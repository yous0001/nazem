import { createHash, randomBytes, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { UserRole } from '@prisma/client';
import * as argon2 from 'argon2';
import type { JwtAccessPayload, JwtRefreshPayload } from '../../../common/types/auth.types';
import { MailService } from '../../mail/mail.service';
import type { AuthResponseDto, UserResponseDto } from '../dto/auth-response.dto';
import type { LoginDto } from '../dto/login.dto';
import type { RegisterDto } from '../dto/register.dto';
import { toUserResponse, type PublicUserRecord } from '../mappers/user.mapper';
import { AuthRepository } from '../repositories/auth.repository';

export interface AuthSessionResult {
  response: AuthResponseDto;
  refreshToken: string;
}

export interface ClientMetadata {
  userAgent: string | null;
  ipAddress: string | null;
}

const ACCESS_TTL_SECONDS = 15 * 60;
const REFRESH_TTL_SECONDS = 30 * 24 * 60 * 60;
const RESET_TOKEN_TTL_MINUTES = 30;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
  ) {}

  public async register(dto: RegisterDto, meta: ClientMetadata): Promise<AuthSessionResult> {
    const existing = await this.authRepository.findUserByEmail(dto.email);
    if (existing) {
      throw new ConflictException({
        code: 'EMAIL_ALREADY_EXISTS',
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
    const user = await this.authRepository.createUserWithPreferences({
      email: dto.email,
      passwordHash,
      name: dto.name,
      timezone: dto.timezone || 'UTC',
      language: dto.language === 'ar' ? 'ar' : 'en',
    });

    const sessionId = randomUUID();
    const { accessToken, refreshToken, expiresAt } = await this.issueTokens(
      user.id,
      user.email,
      user.role,
      sessionId,
    );

    await this.authRepository.createSession({
      id: sessionId,
      userId: user.id,
      refreshTokenHash: this.hashToken(refreshToken),
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    return {
      response: { accessToken, user: toUserResponse(user) },
      refreshToken,
    };
  }

  public async login(dto: LoginDto, meta: ClientMetadata): Promise<AuthSessionResult> {
    const user = await this.authRepository.findUserByEmail(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);
    if (!valid) {
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      throw new UnauthorizedException({
        code: 'ACCOUNT_DISABLED',
        message: 'This account has been deactivated.',
      });
    }

    const sessionId = randomUUID();
    const { accessToken, refreshToken, expiresAt } = await this.issueTokens(
      user.id,
      user.email,
      user.role,
      sessionId,
    );

    await this.authRepository.createSession({
      id: sessionId,
      userId: user.id,
      refreshTokenHash: this.hashToken(refreshToken),
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    return {
      response: { accessToken, user: toUserResponse(user) },
      refreshToken,
    };
  }

  public async refresh(refreshToken: string | undefined): Promise<AuthSessionResult> {
    if (!refreshToken) {
      throw new UnauthorizedException({
        code: 'MISSING_REFRESH_TOKEN',
        message: 'Refresh token is required.',
      });
    }

    const refreshSecret = this.getRequiredSecret('JWT_REFRESH_SECRET');
    let payload: JwtRefreshPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtRefreshPayload>(refreshToken, {
        secret: refreshSecret,
      });
    } catch {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token is invalid or expired.',
      });
    }

    if (payload.type !== 'refresh' || !payload.sub || !payload.sid) {
      throw new UnauthorizedException({
        code: 'INVALID_REFRESH_TOKEN',
        message: 'Refresh token is invalid.',
      });
    }

    const session = await this.authRepository.findActiveSession(payload.sid, payload.sub);
    const incomingHash = this.hashToken(refreshToken);
    if (!session || session.refreshTokenHash !== incomingHash) {
      throw new UnauthorizedException({
        code: 'SESSION_REVOKED',
        message: 'Session is revoked or expired.',
      });
    }

    const user = await this.authRepository.findPublicUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException({
        code: 'ACCOUNT_DISABLED',
        message: 'User account is missing or deactivated.',
      });
    }

    const next = await this.issueTokens(user.id, user.email, user.role, session.id);
    const rotated = await this.authRepository.rotateSession(
      session.id,
      user.id,
      incomingHash,
      this.hashToken(next.refreshToken),
      next.expiresAt,
    );

    if (!rotated) {
      throw new UnauthorizedException({
        code: 'REFRESH_CONFLICT',
        message: 'Refresh token was already used.',
      });
    }

    return {
      response: { accessToken: next.accessToken, user: toUserResponse(user) },
      refreshToken: next.refreshToken,
    };
  }

  public async logout(userId: string, sessionId: string): Promise<void> {
    await this.authRepository.revokeSession(sessionId, userId);
  }

  public async requestPasswordReset(email: string): Promise<{ status: string }> {
    const user = await this.authRepository.findUserByEmail(email);
    if (!user || !user.isActive) {
      return { status: 'ok' };
    }

    const rawToken = randomBytes(32).toString('base64url');
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60_000);

    await this.authRepository.replacePasswordResetToken(user.id, tokenHash, expiresAt);

    const webAppUrl = (
      this.configService.get<string>('WEB_APP_URL') ?? 'http://localhost:5173'
    ).replace(/\/+$/, '');
    const resetUrl = `${webAppUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    try {
      await this.mailService.sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresInMinutes: RESET_TOKEN_TTL_MINUTES,
      });
    } catch (error) {
      this.logger.warn(
        `Failed to send password reset email: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
    }

    return { status: 'ok' };
  }

  public async resetPassword(token: string, newPassword: string): Promise<{ status: string }> {
    const tokenHash = this.hashToken(token);
    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id });
    const updated = await this.authRepository.consumeResetTokenAndUpdatePassword(
      tokenHash,
      passwordHash,
    );

    if (!updated) {
      throw new BadRequestException({
        code: 'INVALID_RESET_TOKEN',
        message: 'This password reset link is invalid or has expired.',
      });
    }

    return { status: 'ok' };
  }

  public async createSessionForUser(
    user: PublicUserRecord,
    meta: ClientMetadata,
  ): Promise<AuthSessionResult> {
    if (!user.isActive) {
      throw new UnauthorizedException({
        code: 'ACCOUNT_DISABLED',
        message: 'This account has been deactivated.',
      });
    }

    const sessionId = randomUUID();
    const { accessToken, refreshToken, expiresAt } = await this.issueTokens(
      user.id,
      user.email,
      user.role,
      sessionId,
    );

    await this.authRepository.createSession({
      id: sessionId,
      userId: user.id,
      refreshTokenHash: this.hashToken(refreshToken),
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    return {
      response: { accessToken, user: toUserResponse(user) },
      refreshToken,
    };
  }

  public async getMe(userId: string): Promise<UserResponseDto> {
    const user = await this.authRepository.findPublicUserById(userId);
    if (!user) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND', message: 'User not found.' });
    }
    return toUserResponse(user);
  }

  private async issueTokens(
    userId: string,
    email: string,
    role: UserRole,
    sessionId: string,
  ): Promise<{ accessToken: string; refreshToken: string; expiresAt: Date }> {
    const accessSecret = this.getRequiredSecret('JWT_ACCESS_SECRET');
    const refreshSecret = this.getRequiredSecret('JWT_REFRESH_SECRET');

    const accessPayload: JwtAccessPayload = {
      sub: userId,
      email,
      role,
      sid: sessionId,
      type: 'access',
    };
    const refreshPayload: JwtRefreshPayload = {
      sub: userId,
      email,
      role,
      sid: sessionId,
      type: 'refresh',
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: accessSecret,
        expiresIn: ACCESS_TTL_SECONDS,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: refreshSecret,
        expiresIn: REFRESH_TTL_SECONDS,
        jwtid: randomUUID(),
      }),
    ]);

    return {
      accessToken,
      refreshToken,
      expiresAt: new Date(Date.now() + REFRESH_TTL_SECONDS * 1000),
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private getRequiredSecret(key: 'JWT_ACCESS_SECRET' | 'JWT_REFRESH_SECRET'): string {
    const secret = this.configService.get<string>(key);
    if (!secret) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
    return secret;
  }
}

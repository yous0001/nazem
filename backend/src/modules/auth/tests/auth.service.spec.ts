import { BadRequestException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../../mail/mail.service';
import { AuthRepository } from '../repositories/auth.repository';
import { AuthService } from '../services/auth.service';

describe('AuthService', () => {
  const createService = (): {
    service: AuthService;
    repository: jest.Mocked<AuthRepository>;
    jwtService: jest.Mocked<JwtService>;
    mailService: jest.Mocked<MailService>;
  } => {
    const repository = {
      findUserByEmail: jest.fn(),
      findPublicUserById: jest.fn(),
      createUserWithPreferences: jest.fn(),
      createSession: jest.fn(),
      findActiveSession: jest.fn(),
      rotateSession: jest.fn(),
      revokeSession: jest.fn(),
      replacePasswordResetToken: jest.fn(),
      consumeResetTokenAndUpdatePassword: jest.fn(),
    } as unknown as jest.Mocked<AuthRepository>;

    const jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-token'),
      verifyAsync: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    const configService = {
      get: jest.fn((key: string) => {
        if (key === 'JWT_ACCESS_SECRET' || key === 'JWT_REFRESH_SECRET') return 'test-secret';
        if (key === 'WEB_APP_URL') return 'https://nazem.vercel.app';
        return undefined;
      }),
    } as unknown as ConfigService;

    const mailService = {
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<MailService>;

    return {
      service: new AuthService(repository, jwtService, configService, mailService),
      repository,
      jwtService,
      mailService,
    };
  };

  it('rejects duplicate registration email with ConflictException', async () => {
    const { service, repository } = createService();
    repository.findUserByEmail.mockResolvedValue({ id: 'existing' } as never);

    await expect(
      service.register(
        { email: 'dup@example.com', password: 'Password123!', name: 'Dup' },
        { userAgent: null, ipAddress: null },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('registers a new user and persists a hashed session', async () => {
    const { service, repository } = createService();
    repository.findUserByEmail.mockResolvedValue(null);
    repository.createUserWithPreferences.mockResolvedValue({
      id: 'user-1',
      email: 'new@example.com',
      name: 'New User',
      role: 'USER',
      isActive: true,
      avatarUrl: null,
      emailVerifiedAt: null,
      createdAt: new Date('2026-12-25T00:00:00.000Z'),
    });
    repository.createSession.mockResolvedValue({} as never);

    const result = await service.register(
      { email: 'new@example.com', password: 'Password123!', name: 'New User', language: 'ar' },
      { userAgent: 'jest', ipAddress: '127.0.0.1' },
    );

    expect(result.response.accessToken).toBe('signed-token');
    expect(result.response.user.email).toBe('new@example.com');
    expect(repository.createSession).toHaveBeenCalledTimes(1);
    const sessionCall = repository.createSession.mock.calls[0][0];
    expect(sessionCall.refreshTokenHash).not.toBe(result.refreshToken);
  });

  it('rejects refresh when token is missing', async () => {
    const { service } = createService();
    await expect(service.refresh(undefined)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns ok silently when requesting reset for unknown email', async () => {
    const { service, repository, mailService } = createService();
    repository.findUserByEmail.mockResolvedValue(null);

    const res = await service.requestPasswordReset('ghost@example.com');
    expect(res).toEqual({ status: 'ok' });
    expect(repository.replacePasswordResetToken).not.toHaveBeenCalled();
    expect(mailService.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it('stores hashed reset token and sends email for active user', async () => {
    const { service, repository, mailService } = createService();
    repository.findUserByEmail.mockResolvedValue({
      id: 'user-1',
      email: 'yousef@example.com',
      name: 'Yousef',
      isActive: true,
    } as never);
    repository.replacePasswordResetToken.mockResolvedValue(undefined);

    const res = await service.requestPasswordReset('yousef@example.com');
    expect(res).toEqual({ status: 'ok' });
    expect(repository.replacePasswordResetToken).toHaveBeenCalledTimes(1);
    expect(mailService.sendPasswordResetEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'yousef@example.com',
        name: 'Yousef',
        resetUrl: expect.stringContaining('https://nazem.vercel.app/reset-password?token='),
      }),
    );
  });

  it('rejects invalid or expired reset token with BadRequestException', async () => {
    const { service, repository } = createService();
    repository.consumeResetTokenAndUpdatePassword.mockResolvedValue(false);

    await expect(service.resetPassword('expired-token-value-12345', 'NewPassword123!')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});

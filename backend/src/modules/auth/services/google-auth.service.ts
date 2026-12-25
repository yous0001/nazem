import { randomBytes, timingSafeEqual } from 'node:crypto';
import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthRepository } from '../repositories/auth.repository';
import { AuthService, type AuthSessionResult, type ClientMetadata } from './auth.service';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

interface GoogleTokenResponse {
  access_token?: string;
}

interface GoogleUserInfo {
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
}

@Injectable()
export class GoogleAuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly authRepository: AuthRepository,
    private readonly authService: AuthService,
  ) {}

  public buildAuthorizationUrl(): { url: string; state: string } {
    const { clientId, redirectUri } = this.getOAuthConfig();
    const state = randomBytes(24).toString('base64url');
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account',
    });

    return { url: `${GOOGLE_AUTH_URL}?${params.toString()}`, state };
  }

  public async handleCallback(
    code: string | undefined,
    state: string | undefined,
    expectedState: string | undefined,
    meta: ClientMetadata,
  ): Promise<AuthSessionResult> {
    if (!code || !state || !expectedState || !this.safeEqual(state, expectedState)) {
      throw new BadRequestException({
        code: 'INVALID_OAUTH_STATE',
        message: 'Invalid or expired Google sign-in session.',
      });
    }

    const { clientId, clientSecret, redirectUri } = this.getOAuthConfig();
    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      throw new UnauthorizedException({
        code: 'GOOGLE_TOKEN_EXCHANGE_FAILED',
        message: 'Failed to verify Google sign-in code.',
      });
    }

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenData.access_token) {
      throw new UnauthorizedException({
        code: 'GOOGLE_TOKEN_MISSING',
        message: 'Google did not return an access token.',
      });
    }

    const profileRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileRes.ok) {
      throw new UnauthorizedException({
        code: 'GOOGLE_PROFILE_FAILED',
        message: 'Failed to load Google profile.',
      });
    }

    const profile = (await profileRes.json()) as GoogleUserInfo;
    if (!profile.email || profile.email_verified !== true) {
      throw new UnauthorizedException({
        code: 'GOOGLE_EMAIL_UNVERIFIED',
        message: 'Google account email must be verified.',
      });
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    const user = await this.authRepository.upsertGoogleUser({
      email: normalizedEmail,
      name: (profile.name?.trim() || normalizedEmail.split('@')[0]).slice(0, 120),
      avatarUrl: profile.picture ?? null,
    });

    return this.authService.createSessionForUser(user, meta);
  }

  public getFrontendBaseUrl(): string {
    const raw = this.configService.get<string>('WEB_APP_URL', 'http://localhost:5173');
    return raw.split(',')[0].trim().replace(/\/+$/, '');
  }

  private getOAuthConfig(): { clientId: string; clientSecret: string; redirectUri: string } {
    const clientId = this.configService.get<string>('GOOGLE_CLIENT_ID');
    const clientSecret = this.configService.get<string>('GOOGLE_CLIENT_SECRET');
    if (!clientId || !clientSecret) {
      throw new ServiceUnavailableException({
        code: 'GOOGLE_OAUTH_NOT_CONFIGURED',
        message: 'Google sign-in is not configured on this server.',
      });
    }

    const explicitCallback = this.configService.get<string>('GOOGLE_CALLBACK_URL');
    const redirectUri = explicitCallback || `${this.getFrontendBaseUrl()}/api/v1/auth/google/callback`;

    return { clientId, clientSecret, redirectUri };
  }

  private safeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) {
      return false;
    }
    return timingSafeEqual(bufA, bufB);
  }
}

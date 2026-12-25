import { BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthRepository } from '../repositories/auth.repository';
import { AuthService } from '../services/auth.service';
import { GoogleAuthService } from '../services/google-auth.service';

describe('GoogleAuthService', () => {
  const createService = (env: Record<string, string | undefined>): GoogleAuthService => {
    const configService = {
      get: jest.fn((key: string, fallback?: string) => env[key] ?? fallback),
    } as unknown as ConfigService;

    return new GoogleAuthService(
      configService,
      {} as AuthRepository,
      {} as AuthService,
    );
  };

  it('throws ServiceUnavailableException when Google credentials are missing', () => {
    const service = createService({});
    expect(() => service.buildAuthorizationUrl()).toThrow(ServiceUnavailableException);
  });

  it('builds a valid Google OAuth authorization URL with CSRF state', () => {
    const service = createService({
      GOOGLE_CLIENT_ID: 'client-123',
      GOOGLE_CLIENT_SECRET: 'secret-456',
      WEB_APP_URL: 'https://nazem-frontend.vercel.app',
    });

    const { url, state } = service.buildAuthorizationUrl();
    expect(state.length).toBeGreaterThan(16);
    expect(url).toContain('https://accounts.google.com/o/oauth2/v2/auth?');
    expect(url).toContain('client_id=client-123');
    expect(url).toContain(encodeURIComponent('https://nazem-frontend.vercel.app/api/v1/auth/google/callback'));
  });

  it('rejects callback with mismatched CSRF state', async () => {
    const service = createService({
      GOOGLE_CLIENT_ID: 'client-123',
      GOOGLE_CLIENT_SECRET: 'secret-456',
    });

    await expect(
      service.handleCallback('code-1', 'state-a', 'state-b', { userAgent: null, ipAddress: null }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

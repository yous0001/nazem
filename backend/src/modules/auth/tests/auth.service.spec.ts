import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthRepository } from '../repositories/auth.repository';
import { AuthService } from '../services/auth.service';

describe('AuthService', () => {
  const createService = (): {
    service: AuthService;
    repository: jest.Mocked<AuthRepository>;
    jwtService: jest.Mocked<JwtService>;
  } => {
    const repository = {
      findUserByEmail: jest.fn(),
      findPublicUserById: jest.fn(),
      createUserWithPreferences: jest.fn(),
      createSession: jest.fn(),
      findActiveSession: jest.fn(),
      rotateSession: jest.fn(),
      revokeSession: jest.fn(),
    } as unknown as jest.Mocked<AuthRepository>;

    const jwtService = {
      signAsync: jest.fn().mockResolvedValue('signed-token'),
      verifyAsync: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    const configService = {
      get: jest.fn((key: string) =>
        key === 'JWT_ACCESS_SECRET' || key === 'JWT_REFRESH_SECRET' ? 'test-secret' : undefined,
      ),
    } as unknown as ConfigService;

    return {
      service: new AuthService(repository, jwtService, configService),
      repository,
      jwtService,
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
});

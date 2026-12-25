import type { UserRole } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export interface JwtAccessPayload {
  sub: string;
  email: string;
  role: UserRole;
  sid: string;
  type: 'access';
}

export interface JwtRefreshPayload {
  sub: string;
  email: string;
  role: UserRole;
  sid: string;
  type: 'refresh';
}

import type { User } from '@prisma/client';
import type { UserResponseDto } from '../dto/auth-response.dto';

export type PublicUserRecord = Pick<
  User,
  'id' | 'email' | 'name' | 'role' | 'isActive' | 'avatarUrl' | 'emailVerifiedAt' | 'createdAt'
>;

export function toUserResponse(user: PublicUserRecord): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    avatarUrl: user.avatarUrl,
    emailVerifiedAt: user.emailVerifiedAt ? user.emailVerifiedAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
  };
}

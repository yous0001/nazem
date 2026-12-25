export interface UsersModuleOptions {
  avatarFolder: string;
  maxNameLength: number;
}

export const USERS_MODULE_OPTIONS = Symbol('USERS_MODULE_OPTIONS');

export function createUsersOptions(): UsersModuleOptions {
  return {
    avatarFolder: 'avatars',
    maxNameLength: 120,
  };
}

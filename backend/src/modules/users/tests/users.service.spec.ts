import { NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { UploadsService } from '../../uploads/uploads.service';
import type { UserProfileRecord, UsersRepository } from '../repositories/users.repository';
import { UsersService } from '../services/users.service';
import { createUsersOptions } from '../users.options';

describe('UsersService', () => {
  const now = new Date('2026-12-26T00:00:00.000Z');
  const baseUser: UserProfileRecord = {
    id: 'user-1',
    email: 'yousef@nazem.app',
    name: 'Yousef',
    role: UserRole.USER,
    isActive: true,
    avatarUrl: null,
    createdAt: now,
    updatedAt: now,
  };

  it('throws NotFoundException when user does not exist', async () => {
    const repo = {
      findById: jest.fn().mockResolvedValue(null),
      updateProfile: jest.fn(),
    } as unknown as UsersRepository;
    const uploads = {
      uploadImage: jest.fn(),
    } as unknown as UploadsService;

    const service = new UsersService(repo, uploads, createUsersOptions());
    await expect(service.getProfile('missing')).rejects.toThrow(NotFoundException);
  });

  it('updates user name trimmed', async () => {
    const repo = {
      findById: jest.fn().mockResolvedValue(baseUser),
      updateProfile: jest.fn().mockResolvedValue({ ...baseUser, name: 'Yousef A.' }),
    } as unknown as UsersRepository;
    const uploads = { uploadImage: jest.fn() } as unknown as UploadsService;

    const service = new UsersService(repo, uploads, createUsersOptions());
    const result = await service.updateProfile('user-1', { name: '  Yousef A.  ' });

    expect(repo.updateProfile).toHaveBeenCalledWith('user-1', { name: 'Yousef A.' });
    expect(result.name).toBe('Yousef A.');
  });

  it('uploads avatar via UploadsService and persists URL', async () => {
    const url = 'https://cdn.nazem.app/avatars/user-1/pic.webp';
    const repo = {
      findById: jest.fn().mockResolvedValue(baseUser),
      updateProfile: jest.fn().mockResolvedValue({ ...baseUser, avatarUrl: url }),
    } as unknown as UsersRepository;
    const uploads = {
      uploadImage: jest.fn().mockResolvedValue({
        key: 'avatars/user-1/pic.webp',
        url,
        contentType: 'image/webp',
        size: 100,
      }),
    } as unknown as UploadsService;

    const service = new UsersService(repo, uploads, createUsersOptions());
    const result = await service.updateAvatar('user-1', {
      originalname: 'pic.webp',
      mimetype: 'image/webp',
      size: 100,
      buffer: Buffer.from('img'),
    });

    expect(uploads.uploadImage).toHaveBeenCalledWith('user-1', expect.any(Object), 'avatars');
    expect(repo.updateProfile).toHaveBeenCalledWith('user-1', { avatarUrl: url });
    expect(result.avatarUrl).toBe(url);
  });
});

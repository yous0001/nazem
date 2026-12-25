import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { type UploadedFilePayload, UploadsService } from '../../uploads/uploads.service';
import type { UpdateProfileDto, UserProfileResponseDto } from '../dto/user-profile.dto';
import { type UserProfileRecord, UsersRepository } from '../repositories/users.repository';
import { USERS_MODULE_OPTIONS, type UsersModuleOptions } from '../users.options';

function toUserProfileResponse(record: UserProfileRecord): UserProfileResponseDto {
  return {
    id: record.id,
    email: record.email,
    name: record.name,
    role: record.role,
    isActive: record.isActive,
    avatarUrl: record.avatarUrl,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly uploadsService: UploadsService,
    @Inject(USERS_MODULE_OPTIONS) private readonly options: UsersModuleOptions,
  ) {}

  public async getProfile(userId: string): Promise<UserProfileResponseDto> {
    const user = await this.usersRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found.');
    }
    return toUserProfileResponse(user);
  }

  public async updateProfile(
    userId: string,
    dto: UpdateProfileDto,
  ): Promise<UserProfileResponseDto> {
    const existing = await this.usersRepository.findById(userId);
    if (!existing) {
      throw new NotFoundException('User not found.');
    }

    const updated = await this.usersRepository.updateProfile(userId, {
      ...(dto.name !== undefined ? { name: dto.name.trim().slice(0, this.options.maxNameLength) } : {}),
      ...(dto.avatarUrl !== undefined ? { avatarUrl: dto.avatarUrl } : {}),
    });

    return toUserProfileResponse(updated);
  }

  public async updateAvatar(
    userId: string,
    file: UploadedFilePayload | undefined,
  ): Promise<UserProfileResponseDto> {
    const existing = await this.usersRepository.findById(userId);
    if (!existing) {
      throw new NotFoundException('User not found.');
    }

    const uploaded = await this.uploadsService.uploadImage(
      userId,
      file,
      this.options.avatarFolder,
    );

    const updated = await this.usersRepository.updateProfile(userId, {
      avatarUrl: uploaded.url,
    });

    return toUserProfileResponse(updated);
  }
}

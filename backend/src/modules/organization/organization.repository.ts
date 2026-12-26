import { Injectable } from '@nestjs/common';
import type { Category, Project, Space, Tag } from '@prisma/client';
import { PrismaService } from '../../core/database/prisma.service';
import type {
  CreateCategoryDto,
  CreateProjectDto,
  CreateSpaceDto,
  CreateTagDto,
  UpdateCategoryDto,
} from './dto/organization.dto';

@Injectable()
export class OrganizationRepository {
  constructor(private readonly prisma: PrismaService) {}

  public listSpaces(userId: string): Promise<Space[]> {
    return this.prisma.space.findMany({
      where: { userId, archivedAt: null },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    });
  }

  public findOwnedSpace(userId: string, spaceId: string): Promise<Space | null> {
    return this.prisma.space.findFirst({ where: { id: spaceId, userId } });
  }

  public createSpace(userId: string, dto: CreateSpaceDto, isDefault = false): Promise<Space> {
    return this.prisma.space.create({
      data: { userId, name: dto.name, color: dto.color, icon: dto.icon, isDefault },
    });
  }

  public listProjects(userId: string, spaceId?: string): Promise<Project[]> {
    return this.prisma.project.findMany({
      where: { userId, archivedAt: null, ...(spaceId ? { spaceId } : {}) },
      orderBy: { createdAt: 'asc' },
    });
  }

  public createProject(userId: string, dto: CreateProjectDto): Promise<Project> {
    return this.prisma.project.create({
      data: { userId, spaceId: dto.spaceId, name: dto.name, color: dto.color },
    });
  }

  public async archiveProject(userId: string, projectId: string): Promise<boolean> {
    const res = await this.prisma.project.updateMany({
      where: { id: projectId, userId, archivedAt: null },
      data: { archivedAt: new Date() },
    });
    return res.count === 1;
  }

  public listCategories(userId: string, spaceId?: string): Promise<Category[]> {
    return this.prisma.category.findMany({
      where: { userId, ...(spaceId ? { spaceId } : {}) },
      orderBy: { createdAt: 'asc' },
    });
  }

  public createCategory(
    userId: string,
    dto: CreateCategoryDto & { spaceId: string },
  ): Promise<Category> {
    return this.prisma.category.create({
      data: { userId, spaceId: dto.spaceId, name: dto.name, color: dto.color, icon: dto.icon },
    });
  }

  public async updateCategory(
    userId: string,
    categoryId: string,
    dto: UpdateCategoryDto,
  ): Promise<Category | null> {
    const existing = await this.prisma.category.findFirst({
      where: { id: categoryId, userId },
      select: { id: true },
    });
    if (!existing) return null;
    return this.prisma.category.update({
      where: { id: categoryId },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
        ...(dto.icon !== undefined ? { icon: dto.icon } : {}),
      },
    });
  }

  public async deleteCategory(userId: string, categoryId: string): Promise<boolean> {
    const res = await this.prisma.category.deleteMany({ where: { id: categoryId, userId } });
    return res.count === 1;
  }

  public listTags(userId: string): Promise<Tag[]> {
    return this.prisma.tag.findMany({ where: { userId }, orderBy: { name: 'asc' } });
  }

  public findTagByName(userId: string, name: string): Promise<Tag | null> {
    return this.prisma.tag.findFirst({ where: { userId, name } });
  }

  public createTag(userId: string, dto: CreateTagDto): Promise<Tag> {
    return this.prisma.tag.create({ data: { userId, name: dto.name, color: dto.color } });
  }

  public async deleteTag(userId: string, tagId: string): Promise<boolean> {
    const res = await this.prisma.tag.deleteMany({ where: { id: tagId, userId } });
    return res.count === 1;
  }
}

import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  CategoryResponseDto,
  CreateCategoryDto,
  CreateProjectDto,
  CreateSpaceDto,
  CreateTagDto,
  ProjectResponseDto,
  SpaceResponseDto,
  TagResponseDto,
  UpdateCategoryDto,
} from './dto/organization.dto';
import { OrganizationRepository } from './organization.repository';

@Injectable()
export class OrganizationService {
  constructor(private readonly repository: OrganizationRepository) {}

  public async listSpaces(userId: string): Promise<SpaceResponseDto[]> {
    let spaces = await this.repository.listSpaces(userId);
    if (spaces.length === 0) {
      const created = await this.repository.createSpace(
        userId,
        { name: 'Personal', color: '#2563eb', icon: 'home' },
        true,
      );
      spaces = [created];
    }
    return spaces.map((s) => ({
      id: s.id,
      name: s.name,
      color: s.color,
      icon: s.icon,
      isDefault: s.isDefault,
      archivedAt: s.archivedAt ? s.archivedAt.toISOString() : null,
    }));
  }

  public async createSpace(userId: string, dto: CreateSpaceDto): Promise<SpaceResponseDto> {
    const space = await this.repository.createSpace(userId, dto);
    return {
      id: space.id,
      name: space.name,
      color: space.color,
      icon: space.icon,
      isDefault: space.isDefault,
      archivedAt: space.archivedAt ? space.archivedAt.toISOString() : null,
    };
  }

  public async ensureDefaultSpace(userId: string): Promise<string> {
    const spaces = await this.listSpaces(userId);
    return spaces[0].id;
  }

  public async listProjects(userId: string, spaceId?: string): Promise<ProjectResponseDto[]> {
    const rows = await this.repository.listProjects(userId, spaceId);
    return rows.map((p) => ({
      id: p.id,
      spaceId: p.spaceId,
      name: p.name,
      color: p.color,
      archivedAt: p.archivedAt ? p.archivedAt.toISOString() : null,
    }));
  }

  public async createProject(userId: string, dto: CreateProjectDto): Promise<ProjectResponseDto> {
    const space = await this.repository.findOwnedSpace(userId, dto.spaceId);
    if (!space) {
      throw new NotFoundException({ code: 'SPACE_NOT_FOUND', message: 'Space not found.' });
    }
    const p = await this.repository.createProject(userId, dto);
    return {
      id: p.id,
      spaceId: p.spaceId,
      name: p.name,
      color: p.color,
      archivedAt: p.archivedAt ? p.archivedAt.toISOString() : null,
    };
  }

  public async archiveProject(userId: string, projectId: string): Promise<{ status: string }> {
    const ok = await this.repository.archiveProject(userId, projectId);
    if (!ok) {
      throw new NotFoundException({ code: 'PROJECT_NOT_FOUND', message: 'Project not found.' });
    }
    return { status: 'ok' };
  }

  public async listCategories(userId: string, spaceId?: string): Promise<CategoryResponseDto[]> {
    const rows = await this.repository.listCategories(userId, spaceId);
    return rows.map((c) => ({
      id: c.id,
      spaceId: c.spaceId,
      name: c.name,
      color: c.color,
      icon: c.icon,
    }));
  }

  public async createCategory(userId: string, dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    const spaceId = dto.spaceId ?? (await this.ensureDefaultSpace(userId));
    const space = await this.repository.findOwnedSpace(userId, spaceId);
    if (!space) {
      throw new NotFoundException({ code: 'SPACE_NOT_FOUND', message: 'Space not found.' });
    }
    const c = await this.repository.createCategory(userId, { ...dto, spaceId, name: dto.name.trim() });
    return { id: c.id, spaceId: c.spaceId, name: c.name, color: c.color, icon: c.icon };
  }

  public async updateCategory(
    userId: string,
    categoryId: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    const updated = await this.repository.updateCategory(userId, categoryId, dto);
    if (!updated) {
      throw new NotFoundException({ code: 'CATEGORY_NOT_FOUND', message: 'Category not found.' });
    }
    return {
      id: updated.id,
      spaceId: updated.spaceId,
      name: updated.name,
      color: updated.color,
      icon: updated.icon,
    };
  }

  public async deleteCategory(userId: string, categoryId: string): Promise<{ status: string }> {
    const ok = await this.repository.deleteCategory(userId, categoryId);
    if (!ok) {
      throw new NotFoundException({ code: 'CATEGORY_NOT_FOUND', message: 'Category not found.' });
    }
    return { status: 'ok' };
  }

  public async listTags(userId: string): Promise<TagResponseDto[]> {
    const rows = await this.repository.listTags(userId);
    return rows.map((t) => ({ id: t.id, name: t.name, color: t.color }));
  }

  public async createTag(userId: string, dto: CreateTagDto): Promise<TagResponseDto> {
    const normalized = dto.name.trim().toLowerCase();
    const existing = await this.repository.findTagByName(userId, normalized);
    if (existing) {
      throw new ConflictException({ code: 'TAG_ALREADY_EXISTS', message: 'Tag already exists.' });
    }
    const t = await this.repository.createTag(userId, { ...dto, name: normalized });
    return { id: t.id, name: t.name, color: t.color };
  }

  public async deleteTag(userId: string, tagId: string): Promise<{ status: string }> {
    const ok = await this.repository.deleteTag(userId, tagId);
    if (!ok) {
      throw new NotFoundException({ code: 'TAG_NOT_FOUND', message: 'Tag not found.' });
    }
    return { status: 'ok' };
  }
}

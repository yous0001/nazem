import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import {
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
import { OrganizationService } from './organization.service';

@ApiTags('Organization')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class OrganizationController {
  constructor(private readonly service: OrganizationService) {}

  @Get('spaces')
  @ApiOperation({ summary: 'List user spaces (auto-creates Personal default)' })
  @ApiOkResponse({ type: [SpaceResponseDto] })
  public listSpaces(@CurrentUser() user: AuthenticatedUser): Promise<SpaceResponseDto[]> {
    return this.service.listSpaces(user.id);
  }

  @Post('spaces')
  @ApiOperation({ summary: 'Create a space' })
  @ApiOkResponse({ type: SpaceResponseDto })
  public createSpace(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSpaceDto,
  ): Promise<SpaceResponseDto> {
    return this.service.createSpace(user.id, dto);
  }

  @Get('projects')
  @ApiOperation({ summary: 'List user projects' })
  @ApiOkResponse({ type: [ProjectResponseDto] })
  public listProjects(
    @CurrentUser() user: AuthenticatedUser,
    @Query('spaceId') spaceId?: string,
  ): Promise<ProjectResponseDto[]> {
    return this.service.listProjects(user.id, spaceId);
  }

  @Post('projects')
  @ApiOperation({ summary: 'Create a project' })
  @ApiOkResponse({ type: ProjectResponseDto })
  public createProject(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateProjectDto,
  ): Promise<ProjectResponseDto> {
    return this.service.createProject(user.id, dto);
  }

  @Patch('projects/:id/archive')
  @ApiOperation({ summary: 'Archive a project while preserving its tasks' })
  public archiveProject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ status: string }> {
    return this.service.archiveProject(user.id, id);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List user categories' })
  @ApiOkResponse({ type: [CategoryResponseDto] })
  public listCategories(
    @CurrentUser() user: AuthenticatedUser,
    @Query('spaceId') spaceId?: string,
  ): Promise<CategoryResponseDto[]> {
    return this.service.listCategories(user.id, spaceId);
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a category' })
  @ApiOkResponse({ type: CategoryResponseDto })
  public createCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.service.createCategory(user.id, dto);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update a category name, color, or icon' })
  @ApiOkResponse({ type: CategoryResponseDto })
  public updateCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.service.updateCategory(user.id, id, dto);
  }

  @Delete('categories/:id')
  @ApiOperation({ summary: 'Delete a category without deleting its tasks' })
  public deleteCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ status: string }> {
    return this.service.deleteCategory(user.id, id);
  }

  @Get('tags')
  @ApiOperation({ summary: 'List user tags' })
  @ApiOkResponse({ type: [TagResponseDto] })
  public listTags(@CurrentUser() user: AuthenticatedUser): Promise<TagResponseDto[]> {
    return this.service.listTags(user.id);
  }

  @Post('tags')
  @ApiOperation({ summary: 'Create a tag' })
  @ApiOkResponse({ type: TagResponseDto })
  public createTag(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTagDto,
  ): Promise<TagResponseDto> {
    return this.service.createTag(user.id, dto);
  }

  @Delete('tags/:id')
  @ApiOperation({ summary: 'Delete a tag and its task associations' })
  public deleteTag(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ status: string }> {
    return this.service.deleteTag(user.id, id);
  }
}

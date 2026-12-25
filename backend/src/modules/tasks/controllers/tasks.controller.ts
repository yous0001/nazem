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
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import {
  ChecklistItemResponseDto,
  CreateChecklistItemDto,
  CreateTaskDto,
  QueryTasksDto,
  TaskResponseDto,
  UpdateChecklistItemDto,
  UpdateTaskDto,
} from '../dto/task.dto';
import { TasksService } from '../services/tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly service: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List and filter user tasks' })
  @ApiOkResponse({ type: [TaskResponseDto] })
  public listTasks(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryTasksDto,
  ): Promise<TaskResponseDto[]> {
    return this.service.listTasks(user.id, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single owned task' })
  @ApiOkResponse({ type: TaskResponseDto })
  public getTask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TaskResponseDto> {
    return this.service.getTask(user.id, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a task' })
  @ApiOkResponse({ type: TaskResponseDto })
  public createTask(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    return this.service.createTask(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a task with optimistic concurrency (version)' })
  @ApiOkResponse({ type: TaskResponseDto })
  public updateTask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    return this.service.updateTask(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a task and its checklist items' })
  public deleteTask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ status: string }> {
    return this.service.deleteTask(user.id, id);
  }

  @Post(':id/checklist')
  @ApiOperation({ summary: 'Add a checklist item to a task' })
  @ApiOkResponse({ type: ChecklistItemResponseDto })
  public addChecklistItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) taskId: string,
    @Body() dto: CreateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    return this.service.addChecklistItem(user.id, taskId, dto);
  }

  @Patch(':id/checklist/:itemId')
  @ApiOperation({ summary: 'Update a checklist item' })
  @ApiOkResponse({ type: ChecklistItemResponseDto })
  public updateChecklistItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) taskId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateChecklistItemDto,
  ): Promise<ChecklistItemResponseDto> {
    return this.service.updateChecklistItem(user.id, taskId, itemId, dto);
  }

  @Delete(':id/checklist/:itemId')
  @ApiOperation({ summary: 'Delete a checklist item' })
  public deleteChecklistItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) taskId: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<{ status: string }> {
    return this.service.deleteChecklistItem(user.id, taskId, itemId);
  }
}

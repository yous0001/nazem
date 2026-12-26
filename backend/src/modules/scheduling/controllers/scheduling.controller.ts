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
  CreateTimeBlockDto,
  DuplicateDayDto,
  DuplicateDayResponseDto,
  DuplicateTimeBlockDto,
  QueryTimeBlocksDto,
  TimeBlockResponseDto,
  UpdateTimeBlockDto,
  WidgetTodayResponseDto,
} from '../dto/time-block.dto';
import { SchedulingService } from '../services/scheduling.service';

@ApiTags('Scheduling')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('time-blocks')
export class SchedulingController {
  constructor(private readonly service: SchedulingService) {}

  @Get('widget/today')
  @ApiOperation({ summary: 'Compact read-only summary for OS/mobile widgets' })
  @ApiOkResponse({ type: WidgetTodayResponseDto })
  public getWidgetToday(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryTimeBlocksDto,
  ): Promise<WidgetTodayResponseDto> {
    return this.service.getWidgetToday(user.id, query);
  }

  @Get()
  @ApiOperation({ summary: 'List scheduled time blocks for a date range or local date' })
  @ApiOkResponse({ type: [TimeBlockResponseDto] })
  public listBlocks(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryTimeBlocksDto,
  ): Promise<TimeBlockResponseDto[]> {
    return this.service.listBlocks(user.id, query);
  }

  @Post()
  @ApiOperation({ summary: 'Schedule a task as a timed or all-day block' })
  @ApiOkResponse({ type: TimeBlockResponseDto })
  public createBlock(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTimeBlockDto,
  ): Promise<TimeBlockResponseDto> {
    return this.service.createBlock(user.id, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a time block with optimistic concurrency (version)' })
  @ApiOkResponse({ type: TimeBlockResponseDto })
  public updateBlock(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTimeBlockDto,
  ): Promise<TimeBlockResponseDto> {
    return this.service.updateBlock(user.id, id, dto);
  }

  @Post('duplicate-day')
  @ApiOperation({ summary: 'Duplicate a day’s scheduled blocks to multiple target dates' })
  @ApiOkResponse({ type: DuplicateDayResponseDto })
  public duplicateDay(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: DuplicateDayDto,
  ): Promise<DuplicateDayResponseDto> {
    return this.service.duplicateDay(user.id, dto);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a time block (and optionally its underlying task)' })
  @ApiOkResponse({ type: TimeBlockResponseDto })
  public duplicateBlock(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DuplicateTimeBlockDto,
  ): Promise<TimeBlockResponseDto> {
    return this.service.duplicateBlock(user.id, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Unschedule a time block without deleting its task' })
  public deleteBlock(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<{ status: string }> {
    return this.service.deleteBlock(user.id, id);
  }
}

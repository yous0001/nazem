import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import {
  FocusElapsedDto,
  FocusSessionResponseDto,
  StartFocusSessionDto,
} from '../dto/focus.dto';
import { FocusService } from '../services/focus.service';

@ApiTags('Focus')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('focus')
export class FocusController {
  constructor(private readonly focusService: FocusService) {}

  @Get('active')
  @ApiOperation({ summary: 'Get the current active or paused focus session' })
  @ApiOkResponse({ type: FocusSessionResponseDto })
  public getActive(@CurrentUser() user: AuthenticatedUser): Promise<FocusSessionResponseDto | null> {
    return this.focusService.getActive(user.id);
  }

  @Get('history')
  @ApiOperation({ summary: 'List recent completed or cancelled focus sessions' })
  @ApiOkResponse({ type: [FocusSessionResponseDto] })
  public listHistory(@CurrentUser() user: AuthenticatedUser): Promise<FocusSessionResponseDto[]> {
    return this.focusService.listHistory(user.id);
  }

  @Post('start')
  @ApiOperation({ summary: 'Start a new focus session (cancels any existing active one)' })
  @ApiOkResponse({ type: FocusSessionResponseDto })
  public start(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: StartFocusSessionDto,
  ): Promise<FocusSessionResponseDto> {
    return this.focusService.start(user.id, dto);
  }

  @Patch(':id/pause')
  @ApiOperation({ summary: 'Pause an active focus session' })
  @ApiOkResponse({ type: FocusSessionResponseDto })
  public pause(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FocusElapsedDto,
  ): Promise<FocusSessionResponseDto> {
    return this.focusService.pause(user.id, id, dto.elapsedSeconds);
  }

  @Patch(':id/resume')
  @ApiOperation({ summary: 'Resume a paused focus session' })
  @ApiOkResponse({ type: FocusSessionResponseDto })
  public resume(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<FocusSessionResponseDto> {
    return this.focusService.resume(user.id, id);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Mark a focus session as completed' })
  @ApiOkResponse({ type: FocusSessionResponseDto })
  public complete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FocusElapsedDto,
  ): Promise<FocusSessionResponseDto> {
    return this.focusService.complete(user.id, id, dto.elapsedSeconds);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel a focus session' })
  @ApiOkResponse({ type: FocusSessionResponseDto })
  public cancel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: FocusElapsedDto,
  ): Promise<FocusSessionResponseDto> {
    return this.focusService.cancel(user.id, id, dto.elapsedSeconds);
  }
}

import { Body, Controller, Delete, Get, Headers, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../../common/types/auth.types';
import {
  DispatchRemindersResponseDto,
  PublicKeyResponseDto,
  SubscribePushDto,
  UnsubscribePushDto,
} from '../dto/notifications.dto';
import { NotificationsService } from '../services/notifications.service';

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('public-key')
  @ApiOperation({ summary: 'Get VAPID public key for Web Push subscriptions' })
  @ApiOkResponse({ type: PublicKeyResponseDto })
  public getPublicKey(): PublicKeyResponseDto {
    return this.notificationsService.getPublicKey();
  }

  @Post('subscriptions')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Register or update a browser Web Push subscription' })
  public subscribe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SubscribePushDto,
    @Req() req: Request,
  ): Promise<{ status: string }> {
    const ua = req.headers['user-agent'];
    return this.notificationsService.subscribe(
      user.id,
      dto,
      typeof ua === 'string' ? ua.slice(0, 512) : null,
    );
  }

  @Delete('subscriptions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove a browser Web Push subscription' })
  public unsubscribe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UnsubscribePushDto,
  ): Promise<{ status: string }> {
    return this.notificationsService.unsubscribe(user.id, dto.endpoint);
  }

  @Post('test')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send a test push notification to the current user' })
  public sendTest(@CurrentUser() user: AuthenticatedUser): Promise<{ sent: number }> {
    return this.notificationsService.sendTest(user.id);
  }

  @Post('dispatch')
  @HttpCode(200)
  @ApiOperation({ summary: 'Stateless cron endpoint to dispatch due task reminders' })
  @ApiOkResponse({ type: DispatchRemindersResponseDto })
  public dispatch(
    @Headers('x-cron-secret') cronSecret: string | undefined,
  ): Promise<DispatchRemindersResponseDto> {
    return this.notificationsService.dispatchDueReminders(cronSecret);
  }
}

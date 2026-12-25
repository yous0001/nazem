import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { PreferencesResponseDto, UpdatePreferencesDto } from './dto/preferences.dto';
import { PreferencesService } from './preferences.service';

@ApiTags('Preferences')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('preferences')
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Get()
  @ApiOperation({ summary: 'Get authenticated user preferences' })
  @ApiOkResponse({ type: PreferencesResponseDto })
  public getPreferences(@CurrentUser() user: AuthenticatedUser): Promise<PreferencesResponseDto> {
    return this.preferencesService.getPreferences(user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Update authenticated user preferences' })
  @ApiOkResponse({ type: PreferencesResponseDto })
  public updatePreferences(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePreferencesDto,
  ): Promise<PreferencesResponseDto> {
    return this.preferencesService.updatePreferences(user.id, dto);
  }
}

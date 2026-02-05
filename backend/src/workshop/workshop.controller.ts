import { Controller, Get, Put, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { WorkshopService } from './workshop.service';
import { UpdateSettingsDto, CreateBlockedDateDto } from './dto/workshop.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('workshop')
export class WorkshopController {
  constructor(private workshopService: WorkshopService) {}

  @Get('settings')
  async getSettings() {
    return this.workshopService.getAllSettings();
  }

  @Put('settings')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateSettings(@Body() dto: UpdateSettingsDto) {
    return this.workshopService.updateSettings(dto.settings);
  }

  @Get('blocked-dates')
  async getBlockedDates() {
    return this.workshopService.getBlockedDates();
  }

  @Post('blocked-dates')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async addBlockedDate(@Body() dto: CreateBlockedDateDto) {
    return this.workshopService.addBlockedDate(dto);
  }

  @Delete('blocked-dates/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async removeBlockedDate(@Param('id') id: string) {
    await this.workshopService.removeBlockedDate(id);
    return { message: 'Zablokowana data została usunięta' };
  }
}

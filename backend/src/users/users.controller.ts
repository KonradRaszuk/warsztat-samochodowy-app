import { Controller, Get, Put, Delete, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateUserDto, ChangePasswordDto, DeleteAccountDto } from './dto/update-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  async getProfile(@Request() req: any) {
    const user = await this.usersService.findById(req.user.id);
    const { passwordHash, ...result } = user;
    return result;
  }

  @Put('me')
  async updateProfile(@Request() req: any, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.update(req.user.id, dto);
    const { passwordHash, ...result } = user;
    return result;
  }

  @Put('me/password')
  async changePassword(@Request() req: any, @Body() dto: ChangePasswordDto) {
    await this.usersService.updatePassword(req.user.id, dto.oldPassword, dto.newPassword);
    return { message: 'Hasło zostało zmienione' };
  }

  @Get('me/export')
  async exportData(@Request() req: any) {
    return this.usersService.exportUserData(req.user.id);
  }

  @Delete('me')
  async deleteAccount(@Request() req: any, @Body() dto: DeleteAccountDto) {
    await this.usersService.delete(req.user.id, dto.password);
    return { message: 'Konto zostało usunięte' };
  }
}

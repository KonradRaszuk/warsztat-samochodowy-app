import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto, UpdateReviewDto, AdminResponseDto } from './dto/review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Get()
  async findAll(@Query('all') all?: string) {
    const includeUnapproved = all === 'true';
    return this.reviewsService.findAll(includeUnapproved);
  }

  @Get('stats')
  async getStats() {
    return this.reviewsService.getStats();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Request() req: any, @Body() dto: CreateReviewDto) {
    return this.reviewsService.create(req.user.id, dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Request() req: any, @Body() dto: UpdateReviewDto) {
    return this.reviewsService.update(id, req.user.id, dto);
  }

  @Put(':id/response')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async addResponse(@Param('id') id: string, @Body() dto: AdminResponseDto) {
    return this.reviewsService.addAdminResponse(id, dto.adminResponse);
  }

  @Put(':id/approve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async toggleApproval(@Param('id') id: string) {
    return this.reviewsService.toggleApproval(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async delete(@Param('id') id: string) {
    await this.reviewsService.delete(id);
    return { message: 'Opinia została usunięta' };
  }
}

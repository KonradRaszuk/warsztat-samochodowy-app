import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingStatusDto, CancelBookingDto } from './dto/booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/roles.guard';
import { Roles } from '../common/roles.decorator';
import { UserRole } from '../users/user.entity';
import { BookingStatus } from './booking.entity';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Get('availability')
  async getAvailability(
    @Query('date') date: string,
    @Query('duration') duration?: string
  ) {
    const dur = duration ? parseInt(duration) : 60;
    return this.bookingsService.getAvailableSlots(date, dur);
  }

  @Get('revenue')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async getRevenue(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string
  ) {
    return this.bookingsService.getRevenueStats(dateFrom, dateTo);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Request() req: any,
    @Query('status') status?: BookingStatus,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string
  ) {
    const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
    return this.bookingsService.findAll(userId, { status, dateFrom, dateTo });
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @Request() req: any) {
    const booking = await this.bookingsService.findById(id);

    if (req.user.role !== UserRole.ADMIN && booking.userId !== req.user.id) {
      return { message: 'Brak dostępu' };
    }

    return booking;
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Request() req: any, @Body() dto: CreateBookingDto) {
    // Admin może tworzyć rezerwacje w imieniu klientów (np. kontakt telefoniczny)
    const userId = (req.user.role === UserRole.ADMIN && dto.userId) ? dto.userId : req.user.id;
    return this.bookingsService.create(userId, dto);
  }

  @Put(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateStatus(@Param('id') id: string, @Body() dto: UpdateBookingStatusDto) {
    return this.bookingsService.updateStatus(id, dto.status, dto.reason);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async cancel(@Param('id') id: string, @Request() req: any, @Body() dto: CancelBookingDto) {
    const isAdmin = req.user.role === UserRole.ADMIN;
    return this.bookingsService.cancel(id, req.user.id, isAdmin, dto.reason);
  }
}

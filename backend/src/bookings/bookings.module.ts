import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './booking.entity';
import { BookingService as BookingServiceEntity } from './booking-service.entity';
import { WorkshopSettings } from '../workshop/workshop-settings.entity';
import { BlockedDate } from '../workshop/blocked-date.entity';
import { User } from '../users/user.entity';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { ServicesModule } from '../services/services.module';
import { WorkshopModule } from '../workshop/workshop.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Booking, BookingServiceEntity, WorkshopSettings, BlockedDate, User]),
    ServicesModule,
    WorkshopModule,
    NotificationsModule,
  ],
  providers: [BookingsService],
  controllers: [BookingsController],
  exports: [BookingsService],
})
export class BookingsModule {}

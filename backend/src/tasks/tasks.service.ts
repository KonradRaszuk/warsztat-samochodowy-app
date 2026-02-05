import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BookingsService } from '../bookings/bookings.service';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(private bookingsService: BookingsService) {}

  // Wysyłaj przypomnienia codziennie o 10:00
  @Cron(CronExpression.EVERY_DAY_AT_10AM)
  async handleBookingReminders() {
    this.logger.log('Uruchamiam wysyłanie przypomnień o rezerwacjach...');
    try {
      await this.bookingsService.sendReminders();
      this.logger.log('Przypomnienia zostały wysłane');
    } catch (error) {
      this.logger.error('Błąd podczas wysyłania przypomnień', error);
    }
  }
}

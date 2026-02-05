import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { Booking, BookingStatus } from './booking.entity';
import { BookingService as BookingServiceEntity } from './booking-service.entity';
import { WorkshopSettings } from '../workshop/workshop-settings.entity';
import { BlockedDate } from '../workshop/blocked-date.entity';
import { User } from '../users/user.entity';
import { ServicesService } from '../services/services.service';
import { WorkshopService } from '../workshop/workshop.service';
import { NotificationsService } from '../notifications/notifications.service';

const STATUS_LABELS: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: 'Oczekuje na potwierdzenie',
  [BookingStatus.CONFIRMED]: 'Potwierdzona',
  [BookingStatus.CANCELLED]: 'Anulowana',
  [BookingStatus.COMPLETED]: 'Zakończona',
};

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(BookingServiceEntity)
    private bookingServicesRepository: Repository<BookingServiceEntity>,
    @InjectRepository(WorkshopSettings)
    private workshopSettingsRepo: Repository<WorkshopSettings>,
    @InjectRepository(BlockedDate)
    private blockedDatesRepo: Repository<BlockedDate>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private servicesService: ServicesService,
    private workshopService: WorkshopService,
    private notificationsService: NotificationsService,
  ) {}

  async findAll(userId?: string, filters?: {
    status?: BookingStatus;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<Booking[]> {
    const query = this.bookingsRepository.createQueryBuilder('booking')
      .leftJoinAndSelect('booking.bookingServices', 'bs')
      .leftJoinAndSelect('bs.service', 'service')
      .leftJoinAndSelect('booking.user', 'user')
      .orderBy('booking.bookingDate', 'DESC')
      .addOrderBy('booking.bookingTime', 'DESC');

    if (userId) {
      query.where('booking.userId = :userId', { userId });
    }

    if (filters?.status) {
      query.andWhere('booking.status = :status', { status: filters.status });
    }

    if (filters?.dateFrom) {
      query.andWhere('booking.bookingDate >= :dateFrom', { dateFrom: filters.dateFrom });
    }

    if (filters?.dateTo) {
      query.andWhere('booking.bookingDate <= :dateTo', { dateTo: filters.dateTo });
    }

    return query.getMany();
  }

  async findById(id: string): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['bookingServices', 'bookingServices.service', 'user', 'review'],
    });

    if (!booking) {
      throw new NotFoundException('Rezerwacja nie została znaleziona');
    }

    return booking;
  }

  async create(userId: string, data: {
    serviceIds: string[];
    bookingDate: string;
    bookingTime: string;
    carBrand: string;
    carModel: string;
    carYear: number;
    carRegistration: string;
    customProblem?: string;
  }): Promise<Booking> {
    const services = await this.servicesService.findByIds(data.serviceIds);
    const totalDuration = services.reduce((sum, s) => sum + s.durationMinutes, 0) || 60;
    const totalPrice = services.reduce((sum, s) => sum + Number(s.priceMin), 0);

    const isAvailable = await this.checkAvailability(
      new Date(data.bookingDate),
      data.bookingTime,
      totalDuration
    );

    if (!isAvailable) {
      throw new BadRequestException('Wybrany termin jest niedostępny');
    }

    const status = data.customProblem ? BookingStatus.PENDING : BookingStatus.CONFIRMED;

    const booking = this.bookingsRepository.create({
      userId,
      bookingDate: data.bookingDate,
      bookingTime: data.bookingTime,
      durationMinutes: totalDuration,
      status,
      carBrand: data.carBrand,
      carModel: data.carModel,
      carYear: data.carYear,
      carRegistration: data.carRegistration,
      customProblem: data.customProblem,
      totalPrice,
    });

    const savedBooking = await this.bookingsRepository.save(booking);

    for (const service of services) {
      const bs = this.bookingServicesRepository.create({
        bookingId: savedBooking.id,
        serviceId: service.id,
      });
      await this.bookingServicesRepository.save(bs);
    }

    // Wysłanie powiadomienia o utworzeniu rezerwacji
    const user = await this.usersRepository.findOne({ where: { id: userId } });
    if (user) {
      const serviceNames = services.map(s => s.name);
      await this.notificationsService.sendBookingConfirmation(
        user.email,
        user.phone,
        user.notificationPreference,
        data.bookingDate,
        data.bookingTime,
        serviceNames,
      );
    }

    return this.findById(savedBooking.id);
  }

  async updateStatus(id: string, status: BookingStatus, reason?: string): Promise<Booking> {
    const booking = await this.findById(id);
    const previousStatus = booking.status;
    booking.status = status;

    if (status === BookingStatus.CANCELLED && reason) {
      booking.cancellationReason = reason;
    }

    const savedBooking = await this.bookingsRepository.save(booking);

    // Wysłanie powiadomienia o zmianie statusu (jeśli status się zmienił)
    if (previousStatus !== status && booking.user) {
      const user = await this.usersRepository.findOne({ where: { id: booking.userId } });
      if (user) {
        if (status === BookingStatus.CANCELLED) {
          await this.notificationsService.sendBookingCancellation(
            user.email,
            user.phone,
            user.notificationPreference,
            booking.bookingDate,
            booking.bookingTime,
            reason,
          );
        } else {
          await this.notificationsService.sendBookingStatusChange(
            user.email,
            user.phone,
            user.notificationPreference,
            booking.bookingDate,
            booking.bookingTime,
            status,
            STATUS_LABELS[status],
          );
        }
      }
    }

    return savedBooking;
  }

  async cancel(id: string, userId: string, isAdmin: boolean, reason?: string): Promise<Booking> {
    const booking = await this.findById(id);

    if (!isAdmin && booking.userId !== userId) {
      throw new ForbiddenException('Nie masz uprawnień do anulowania tej rezerwacji');
    }

    if (!isAdmin) {
      const bookingDateTime = new Date(`${booking.bookingDate}T${booking.bookingTime}`);
      const now = new Date();
      const hoursUntilBooking = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilBooking < 24) {
        throw new BadRequestException('Rezerwację można anulować tylko na 24 godziny przed wizytą');
      }
    }

    return this.updateStatus(id, BookingStatus.CANCELLED, reason);
  }

  async getAvailableSlots(date: string, duration: number): Promise<string[]> {
    const dayOfWeek = new Date(date).getDay();
    const settings = await this.workshopSettingsRepo.findOne({
      where: { dayOfWeek },
    });

    if (!settings || !settings.isOpen) {
      return [];
    }

    const blockedCount = await this.blockedDatesRepo.count({
      where: {
        dateFrom: LessThanOrEqual(date),
        dateTo: MoreThanOrEqual(date),
      },
    });
    if (blockedCount > 0) {
      return [];
    }

    const slots: string[] = [];
    const openMinutes = this.timeToMinutes(settings.openingTime);
    const closeMinutes = this.timeToMinutes(settings.closingTime);

    for (let time = openMinutes; time + duration <= closeMinutes; time += 30) {
      const timeStr = this.minutesToTime(time);
      const isAvailable = await this.checkAvailability(new Date(date), timeStr, duration);

      if (isAvailable) {
        slots.push(timeStr);
      }
    }

    return slots;
  }

  async checkAvailability(date: Date, time: string, duration: number): Promise<boolean> {
    const dayOfWeek = date.getDay();
    const dateStr = date instanceof Date ? date.toISOString().split('T')[0] : String(date);

    const settings = await this.workshopSettingsRepo.findOne({
      where: { dayOfWeek },
    });

    if (!settings || !settings.isOpen) {
      return false;
    }

    const startMinutes = this.timeToMinutes(time);
    const endMinutes = startMinutes + duration;
    const openMinutes = this.timeToMinutes(settings.openingTime);
    const closeMinutes = this.timeToMinutes(settings.closingTime);

    if (startMinutes < openMinutes || endMinutes > closeMinutes) {
      return false;
    }

    const blockedCount = await this.blockedDatesRepo.count({
      where: {
        dateFrom: LessThanOrEqual(dateStr),
        dateTo: MoreThanOrEqual(dateStr),
      },
    });
    if (blockedCount > 0) {
      return false;
    }

    const existingBookings = await this.bookingsRepository.find({
      where: {
        bookingDate: dateStr,
        status: In([BookingStatus.PENDING, BookingStatus.CONFIRMED]),
      },
    });

    let conflictCount = 0;
    for (const booking of existingBookings) {
      const bStart = this.timeToMinutes(booking.bookingTime);
      const bEnd = bStart + booking.durationMinutes;

      if (!(endMinutes <= bStart || startMinutes >= bEnd)) {
        conflictCount++;
      }
    }

    return conflictCount < settings.maxConcurrentBookings;
  }

  async getRevenueStats(dateFrom?: string, dateTo?: string): Promise<{
    totalRevenue: number;
    completedBookings: number;
    averageRevenue: number;
  }> {
    const query = this.bookingsRepository.createQueryBuilder('booking')
      .where('booking.status = :status', { status: BookingStatus.COMPLETED })
      .andWhere('booking.totalPrice IS NOT NULL');

    if (dateFrom) {
      query.andWhere('booking.bookingDate >= :dateFrom', { dateFrom });
    }
    if (dateTo) {
      query.andWhere('booking.bookingDate <= :dateTo', { dateTo });
    }

    const result = await query
      .select('SUM(booking.totalPrice)', 'totalRevenue')
      .addSelect('COUNT(booking.id)', 'completedBookings')
      .addSelect('AVG(booking.totalPrice)', 'averageRevenue')
      .getRawOne();

    return {
      totalRevenue: parseFloat(result.totalRevenue) || 0,
      completedBookings: parseInt(result.completedBookings) || 0,
      averageRevenue: parseFloat(result.averageRevenue) || 0,
    };
  }

  // Metoda do wysyłania przypomnień (wywoływana przez scheduler/cron)
  async sendReminders(): Promise<void> {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const bookings = await this.bookingsRepository.find({
      where: {
        bookingDate: tomorrowStr,
        status: In([BookingStatus.CONFIRMED]),
      },
      relations: ['user'],
    });

    for (const booking of bookings) {
      if (booking.user) {
        await this.notificationsService.sendBookingReminder(
          booking.user.email,
          booking.user.phone,
          booking.user.notificationPreference,
          booking.bookingDate,
          booking.bookingTime,
        );
      }
    }
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private minutesToTime(minutes: number): string {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  }
}

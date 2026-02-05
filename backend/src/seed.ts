import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './users/user.entity';
import { Service } from './services/service.entity';
import { WorkshopSettings } from './workshop/workshop-settings.entity';
import { BlockedDate } from './workshop/blocked-date.entity';
import { Booking } from './bookings/booking.entity';
import { BookingService } from './bookings/booking-service.entity';
import { Review } from './reviews/review.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '1',
  database: process.env.DB_NAME || 'workshop_app_db',
  entities: [User, Service, WorkshopSettings, BlockedDate, Booking, BookingService, Review],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('Połączono z bazą danych');

  const userRepo = dataSource.getRepository(User);
  const serviceRepo = dataSource.getRepository(Service);
  const settingsRepo = dataSource.getRepository(WorkshopSettings);

  const existingAdmin = await userRepo.findOne({ where: { email: 'admin@warsztat.pl' } });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('admin', 10);
    const admin = userRepo.create({
      email: 'admin@warsztat.pl',
      passwordHash,
      firstName: 'Administrator',
      lastName: 'Systemu',
      phone: '123456789',
      role: UserRole.ADMIN,
    });
    await userRepo.save(admin);
    console.log('Utworzono konto administratora');
  }

  const existingServices = await serviceRepo.count();
  if (existingServices === 0) {
    const services = [
      { name: 'Wymiana oleju', description: 'Wymiana oleju silnikowego wraz z filtrem oleju', priceMin: 100, priceMax: 150, durationMinutes: 30 },
      { name: 'Przegląd techniczny', description: 'Kompleksowy przegląd techniczny pojazdu', priceMin: 150, priceMax: 200, durationMinutes: 60 },
      { name: 'Wymiana klocków hamulcowych', description: 'Wymiana klocków hamulcowych przednich lub tylnych', priceMin: 200, priceMax: 400, durationMinutes: 90 },
      { name: 'Serwis klimatyzacji', description: 'Odgrzybianie i uzupełnienie czynnika chłodzącego', priceMin: 150, priceMax: 250, durationMinutes: 45 },
      { name: 'Diagnostyka komputerowa', description: 'Odczyt błędów z komputera pokładowego', priceMin: 100, priceMax: 150, durationMinutes: 30 },
      { name: 'Wymiana rozrządu', description: 'Wymiana paska lub łańcucha rozrządu', priceMin: 800, priceMax: 1500, durationMinutes: 240 },
      { name: 'Wymiana opon', description: 'Sezonowa wymiana opon z wyważeniem', priceMin: 80, priceMax: 120, durationMinutes: 30 },
      { name: 'Geometria kół', description: 'Ustawienie geometrii zawieszenia', priceMin: 150, priceMax: 200, durationMinutes: 60 },
    ];

    for (const s of services) {
      const service = serviceRepo.create(s);
      await serviceRepo.save(service);
    }
    console.log('Dodano przykładowe usługi');
  }

  const existingSettings = await settingsRepo.count();
  if (existingSettings === 0) {
    const settings: Partial<WorkshopSettings>[] = [
      { dayOfWeek: 0, isOpen: false, maxConcurrentBookings: 1 },
      { dayOfWeek: 1, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 2, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 3, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 4, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 5, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 6, isOpen: true, openingTime: '09:00', closingTime: '14:00', maxConcurrentBookings: 1 },
    ];

    for (const s of settings) {
      const setting = settingsRepo.create(s);
      await settingsRepo.save(setting);
    }
    console.log('Dodano ustawienia godzin pracy');
  }

  await dataSource.destroy();
  console.log('Seed zakończony');
}

seed().catch(console.error);

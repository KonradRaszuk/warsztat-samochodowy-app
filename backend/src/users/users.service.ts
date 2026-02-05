import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole, NotificationPreference } from './user.entity';
import { Booking } from '../bookings/booking.entity';
import { Review } from '../reviews/review.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Użytkownik nie został znaleziony');
    }
    return user;
  }

  async create(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    role?: UserRole;
  }): Promise<User> {
    const existing = await this.findByEmail(data.email);
    if (existing) {
      throw new ConflictException('Użytkownik z tym adresem email już istnieje');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = this.usersRepository.create({
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      role: data.role || UserRole.USER,
    });

    return this.usersRepository.save(user);
  }

  async update(id: string, data: Partial<{
    firstName: string;
    lastName: string;
    phone: string;
    notificationPreference: NotificationPreference;
  }>): Promise<User> {
    const user = await this.findById(id);
    Object.assign(user, data);
    return this.usersRepository.save(user);
  }

  async updatePassword(id: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await this.findById(id);

    const isValid = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isValid) {
      throw new ConflictException('Nieprawidłowe aktualne hasło');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.save(user);
  }

  async delete(id: string, password: string): Promise<void> {
    const user = await this.findById(id);

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new ConflictException('Nieprawidłowe hasło');
    }

    await this.usersRepository.remove(user);
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash);
  }

  async exportUserData(id: string): Promise<object> {
    const user = await this.findById(id);

    const bookings = await this.bookingsRepository.find({
      where: { userId: id },
      relations: ['bookingServices', 'bookingServices.service'],
      order: { createdAt: 'DESC' },
    });

    const reviews = await this.reviewsRepository.find({
      where: { userId: id },
      order: { createdAt: 'DESC' },
    });

    return {
      dane_osobowe: {
        email: user.email,
        imie: user.firstName,
        nazwisko: user.lastName,
        telefon: user.phone,
        preferencje_powiadomien: user.notificationPreference,
        data_rejestracji: user.createdAt,
      },
      rezerwacje: bookings.map(b => ({
        data: b.bookingDate,
        godzina: b.bookingTime,
        status: b.status,
        samochod: `${b.carBrand} ${b.carModel} ${b.carYear} (${b.carRegistration})`,
        uslugi: b.bookingServices?.map(bs => bs.service?.name).filter(Boolean),
        cena: b.totalPrice,
        utworzono: b.createdAt,
      })),
      opinie: reviews.map(r => ({
        ocena: r.rating,
        komentarz: r.comment,
        odpowiedz_admina: r.adminResponse,
        utworzono: r.createdAt,
      })),
      data_eksportu: new Date().toISOString(),
    };
  }
}

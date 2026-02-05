import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index } from 'typeorm';
import { BookingService } from '../bookings/booking-service.entity';

@Entity('services')
@Index('idx_services_is_active', ['isActive'])
export class Service {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  priceMin: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  priceMax: number;

  @Column()
  durationMinutes: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => BookingService, bs => bs.service)
  bookingServices: BookingService[];
}

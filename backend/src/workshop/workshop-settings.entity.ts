import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('workshop_settings')
export class WorkshopSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  dayOfWeek: number;

  @Column({ type: 'time', nullable: true })
  openingTime: string;

  @Column({ type: 'time', nullable: true })
  closingTime: string;

  @Column({ default: true })
  isOpen: boolean;

  @Column({ default: 1 })
  maxConcurrentBookings: number;
}

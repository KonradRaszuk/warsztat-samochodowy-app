import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { WorkshopSettings } from './workshop-settings.entity';
import { BlockedDate } from './blocked-date.entity';

@Injectable()
export class WorkshopService {
  constructor(
    @InjectRepository(WorkshopSettings)
    private settingsRepository: Repository<WorkshopSettings>,
    @InjectRepository(BlockedDate)
    private blockedDatesRepository: Repository<BlockedDate>,
  ) {}

  async getAllSettings(): Promise<WorkshopSettings[]> {
    return this.settingsRepository.find({ order: { dayOfWeek: 'ASC' } });
  }

  async getSettingsForDay(dayOfWeek: number): Promise<WorkshopSettings | null> {
    return this.settingsRepository.findOne({ where: { dayOfWeek } });
  }

  async updateSettings(settings: Partial<WorkshopSettings>[]): Promise<WorkshopSettings[]> {
    for (const setting of settings) {
      const existing = await this.settingsRepository.findOne({
        where: { dayOfWeek: setting.dayOfWeek },
      });

      if (existing) {
        Object.assign(existing, setting);
        await this.settingsRepository.save(existing);
      } else {
        const newSetting = this.settingsRepository.create(setting);
        await this.settingsRepository.save(newSetting);
      }
    }

    return this.getAllSettings();
  }

  async getBlockedDates(): Promise<BlockedDate[]> {
    return this.blockedDatesRepository.find({ order: { dateFrom: 'ASC' } });
  }

  async isDateBlocked(date: string): Promise<boolean> {
    const count = await this.blockedDatesRepository.count({
      where: {
        dateFrom: LessThanOrEqual(date),
        dateTo: MoreThanOrEqual(date),
      },
    });

    return count > 0;
  }

  async addBlockedDate(data: {
    dateFrom: string;
    dateTo: string;
    reason?: string;
  }): Promise<BlockedDate> {
    const blocked = this.blockedDatesRepository.create(data);
    return this.blockedDatesRepository.save(blocked);
  }

  async removeBlockedDate(id: string): Promise<void> {
    const blocked = await this.blockedDatesRepository.findOne({ where: { id } });
    if (!blocked) {
      throw new NotFoundException('Zablokowana data nie została znaleziona');
    }
    await this.blockedDatesRepository.remove(blocked);
  }

  async initializeDefaultSettings(): Promise<void> {
    const existing = await this.settingsRepository.count();
    if (existing > 0) return;

    const defaults: Partial<WorkshopSettings>[] = [
      { dayOfWeek: 0, isOpen: false, maxConcurrentBookings: 1 },
      { dayOfWeek: 1, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 2, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 3, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 4, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 5, isOpen: true, openingTime: '08:00', closingTime: '17:00', maxConcurrentBookings: 2 },
      { dayOfWeek: 6, isOpen: true, openingTime: '09:00', closingTime: '14:00', maxConcurrentBookings: 1 },
    ];

    for (const setting of defaults) {
      const entity = this.settingsRepository.create(setting);
      await this.settingsRepository.save(entity);
    }
  }
}

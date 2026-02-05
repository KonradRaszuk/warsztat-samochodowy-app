import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './service.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private servicesRepository: Repository<Service>,
  ) {}

  async findAll(activeOnly = true): Promise<Service[]> {
    if (activeOnly) {
      return this.servicesRepository.find({
        where: { isActive: true },
        order: { name: 'ASC' },
      });
    }
    return this.servicesRepository.find({ order: { name: 'ASC' } });
  }

  async findById(id: string): Promise<Service> {
    const service = await this.servicesRepository.findOne({ where: { id } });
    if (!service) {
      throw new NotFoundException('Usługa nie została znaleziona');
    }
    return service;
  }

  async findByIds(ids: string[]): Promise<Service[]> {
    return this.servicesRepository.findByIds(ids);
  }

  async create(data: {
    name: string;
    description?: string;
    priceMin: number;
    priceMax: number;
    durationMinutes: number;
  }): Promise<Service> {
    const service = this.servicesRepository.create(data);
    return this.servicesRepository.save(service);
  }

  async update(id: string, data: Partial<{
    name: string;
    description: string;
    priceMin: number;
    priceMax: number;
    durationMinutes: number;
    isActive: boolean;
  }>): Promise<Service> {
    const service = await this.findById(id);
    Object.assign(service, data);
    return this.servicesRepository.save(service);
  }

  async delete(id: string): Promise<void> {
    const service = await this.findById(id);
    await this.servicesRepository.remove(service);
  }
}

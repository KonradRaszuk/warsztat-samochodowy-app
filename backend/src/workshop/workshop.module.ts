import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkshopSettings } from './workshop-settings.entity';
import { BlockedDate } from './blocked-date.entity';
import { WorkshopService } from './workshop.service';
import { WorkshopController } from './workshop.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WorkshopSettings, BlockedDate])],
  providers: [WorkshopService],
  controllers: [WorkshopController],
  exports: [WorkshopService],
})
export class WorkshopModule {}

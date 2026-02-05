import { IsNumber, IsString, IsBoolean, IsOptional, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class WorkshopSettingDto {
  @IsNumber()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @IsOptional()
  @IsString()
  openingTime?: string;

  @IsOptional()
  @IsString()
  closingTime?: string;

  @IsBoolean()
  isOpen: boolean;

  @IsNumber()
  @Min(1)
  maxConcurrentBookings: number;
}

export class UpdateSettingsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkshopSettingDto)
  settings: WorkshopSettingDto[];
}

export class CreateBlockedDateDto {
  @IsString()
  dateFrom: string;

  @IsString()
  dateTo: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

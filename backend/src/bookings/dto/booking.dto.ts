import { IsString, IsArray, IsNumber, IsOptional, IsEnum, Min, Max } from 'class-validator';
import { BookingStatus } from '../booking.entity';

export class CreateBookingDto {
  @IsArray()
  @IsString({ each: true })
  serviceIds: string[];

  @IsString()
  bookingDate: string;

  @IsString()
  bookingTime: string;

  @IsString()
  carBrand: string;

  @IsString()
  carModel: string;

  @IsNumber()
  @Min(1900)
  @Max(2100)
  carYear: number;

  @IsString()
  carRegistration: string;

  @IsOptional()
  @IsString()
  customProblem?: string;

  @IsOptional()
  @IsString()
  userId?: string;
}

export class UpdateBookingStatusDto {
  @IsEnum(BookingStatus)
  status: BookingStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class CancelBookingDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

export class AvailabilityQueryDto {
  @IsString()
  date: string;

  @IsOptional()
  @IsNumber()
  duration?: number;
}

import { IsString, IsNumber, Min, Max, MinLength } from 'class-validator';

export class CreateReviewDto {
  @IsString()
  bookingId: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @MinLength(20)
  comment: string;
}

export class UpdateReviewDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @MinLength(20)
  comment: string;
}

export class AdminResponseDto {
  @IsString()
  @MinLength(1)
  adminResponse: string;
}

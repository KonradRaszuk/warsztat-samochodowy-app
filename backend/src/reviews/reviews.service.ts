import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './review.entity';
import { BookingsService } from '../bookings/bookings.service';
import { BookingStatus } from '../bookings/booking.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    private bookingsService: BookingsService,
  ) {}

  async findAll(includeUnapproved = false): Promise<Review[]> {
    const where = includeUnapproved ? {} : { isApproved: true };
    return this.reviewsRepository.find({
      where,
      relations: ['user', 'booking'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<Review> {
    const review = await this.reviewsRepository.findOne({
      where: { id },
      relations: ['user', 'booking'],
    });

    if (!review) {
      throw new NotFoundException('Opinia nie została znaleziona');
    }

    return review;
  }

  async getStats(): Promise<{ averageRating: number; totalReviews: number }> {
    const result = await this.reviewsRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'averageRating')
      .addSelect('COUNT(review.id)', 'totalReviews')
      .getRawOne();

    return {
      averageRating: parseFloat(result.averageRating) || 0,
      totalReviews: parseInt(result.totalReviews) || 0,
    };
  }

  async create(userId: string, data: {
    bookingId: string;
    rating: number;
    comment: string;
  }): Promise<Review> {
    const booking = await this.bookingsService.findById(data.bookingId);

    if (booking.userId !== userId) {
      throw new ForbiddenException('Nie możesz dodać opinii do tej rezerwacji');
    }

    if (booking.status !== BookingStatus.COMPLETED) {
      throw new BadRequestException('Opinię można dodać tylko po zakończonej wizycie');
    }

    const existingReview = await this.reviewsRepository.findOne({
      where: { bookingId: data.bookingId },
    });

    if (existingReview) {
      throw new BadRequestException('Opinia dla tej rezerwacji już istnieje');
    }

    const review = this.reviewsRepository.create({
      bookingId: data.bookingId,
      userId,
      rating: data.rating,
      comment: data.comment,
    });

    return this.reviewsRepository.save(review);
  }

  async update(id: string, userId: string, data: { rating: number; comment: string }): Promise<Review> {
    const review = await this.findById(id);

    if (review.userId !== userId) {
      throw new ForbiddenException('Nie możesz edytować tej opinii');
    }

    const hoursElapsed = (Date.now() - new Date(review.createdAt).getTime()) / (1000 * 60 * 60);
    if (hoursElapsed > 48) {
      throw new BadRequestException('Opinię można edytować tylko w ciągu 48 godzin od dodania');
    }

    review.rating = data.rating;
    review.comment = data.comment;
    return this.reviewsRepository.save(review);
  }

  async addAdminResponse(id: string, response: string): Promise<Review> {
    const review = await this.findById(id);
    review.adminResponse = response;
    review.adminResponseDate = new Date();
    return this.reviewsRepository.save(review);
  }

  async toggleApproval(id: string): Promise<Review> {
    const review = await this.findById(id);
    review.isApproved = !review.isApproved;
    return this.reviewsRepository.save(review);
  }

  async delete(id: string): Promise<void> {
    const review = await this.findById(id);
    await this.reviewsRepository.remove(review);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByBook(bookId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = reviews.length;
    const averageRating =
      total > 0
        ? Number(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1),
          )
        : 0;

    return { averageRating, totalReviews: total, reviews };
  }

  async upsertReview(bookId: string, userId: string, dto: CreateReviewDto) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) {
      throw new NotFoundException(`Book ${bookId} not found`);
    }

    return this.prisma.review.upsert({
      where: { bookId_userId: { bookId, userId } },
      update: { rating: dto.rating, comment: dto.comment },
      create: {
        bookId,
        userId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}

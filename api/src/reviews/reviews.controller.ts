import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Controller('books/:bookId/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  findByBook(@Param('bookId') bookId: string) {
    return this.reviewsService.findByBook(bookId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  upsertReview(
    @Param('bookId') bookId: string,
    @Request() req: any,
    @Body() dto: CreateReviewDto,
  ) {
    const userId = req.user.userId ?? req.user.sub ?? req.user.id;
    return this.reviewsService.upsertReview(bookId, userId, dto);
  }
}

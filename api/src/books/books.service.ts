import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { isPrismaKnownRequestError } from '../prisma/prisma-error';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

export interface FindAllBooksQuery {
  genreId?: string;
  search?: string;
  page?: string;
  limit?: string;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: dto,
        include: { genre: true },
      });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async findAll(query: FindAllBooksQuery) {
    const page = this.parsePositiveInteger(query.page, 'page', 1);
    const limit = this.parsePositiveInteger(query.limit, 'limit', 10, 100);
    const skip = (page - 1) * limit;
    if (!Number.isSafeInteger(skip)) {
      throw new BadRequestException('The requested page is out of range.');
    }

    const where: Prisma.BookWhereInput = {};

    if (query.genreId) {
      where.genreId = query.genreId;
    }

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: { genre: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true, reviews: true },
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found.`);
    }

    return book;
  }

  async update(id: string, dto: UpdateBookDto) {
    await this.findOne(id);

    try {
      return await this.prisma.book.update({
        where: { id },
        data: dto,
        include: { genre: true },
      });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: string) {
    await this.findOne(id);

    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private parsePositiveInteger(
    value: string | undefined,
    name: string,
    defaultValue: number,
    maxValue = Number.MAX_SAFE_INTEGER,
  ): number {
    if (value === undefined) {
      return defaultValue;
    }

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maxValue) {
      throw new BadRequestException(
        `${name} must be an integer between 1 and ${maxValue}.`,
      );
    }

    return parsed;
  }

  private handlePrismaError(error: unknown, id?: string): never {
    if (isPrismaKnownRequestError(error)) {
      if (error.code === 'P2002') {
        throw new ConflictException('A book with this ISBN already exists.');
      }

      if (error.code === 'P2003') {
        throw new NotFoundException('The specified genre was not found.');
      }

      if (error.code === 'P2025' && id) {
        throw new NotFoundException(`Book with ID ${id} not found.`);
      }
    }

    throw error;
  }
}

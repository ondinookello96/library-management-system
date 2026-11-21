import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { isPrismaKnownRequestError } from '../prisma/prisma-error';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGenreDto, UpdateGenreDto } from './dto/genre.dto';

@Injectable()
export class GenresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateGenreDto) {
    try {
      return await this.prisma.genre.create({ data: dto });
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  findAll() {
    return this.prisma.genre.findMany({
      include: { _count: { select: { books: true } } },
    });
  }

  async findOne(id: string) {
    const genre = await this.prisma.genre.findUnique({
      where: { id },
      include: { books: true },
    });

    if (!genre) {
      throw new NotFoundException(`Genre with ID ${id} not found.`);
    }

    return genre;
  }

  async update(id: string, dto: UpdateGenreDto) {
    await this.findOne(id);

    try {
      return await this.prisma.genre.update({ where: { id }, data: dto });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  async remove(id: string) {
    await this.findOne(id);

    try {
      return await this.prisma.genre.delete({ where: { id } });
    } catch (error) {
      this.handlePrismaError(error, id);
    }
  }

  private handlePrismaError(error: unknown, id?: string): never {
    if (isPrismaKnownRequestError(error)) {
      if (error.code === 'P2002') {
        throw new ConflictException('A genre with this name already exists.');
      }

      if (error.code === 'P2003') {
        throw new ConflictException(
          'A genre that has books assigned to it cannot be deleted.',
        );
      }

      if (error.code === 'P2025' && id) {
        throw new NotFoundException(`Genre with ID ${id} not found.`);
      }
    }

    throw error;
  }
}

// api/src/borrow-requests/borrow-requests.service.ts
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBorrowRequestDto,
  UpdateBorrowRequestStatusDto,
} from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const ids = dto.bookIds?.length
      ? dto.bookIds
      : dto.bookId
        ? [dto.bookId]
        : [];

    if (ids.length === 0) {
      throw new BadRequestException('Provide bookId or non-empty bookIds');
    }

    const books = await this.prisma.book.findMany({
      where: { id: { in: ids } },
    });
    if (books.length !== ids.length) {
      throw new NotFoundException('One or more requested books were not found');
    }

    const defaultDueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14-day default loan

    const created = await this.prisma.$transaction(
      ids.map((bookId) =>
        this.prisma.borrowRequest.create({
          data: {
            userId,
            bookId,
            dueDate: defaultDueDate,
          },
          include: {
            book: true,
            user: { select: { id: true, email: true, name: true } },
          },
        }),
      ),
    );

    return ids.length === 1 && dto.bookId ? created[0] : created;
  }

  async findAllForAdmin() {
    return this.prisma.borrowRequest.findMany({
      include: {
        book: true,
        user: { select: { id: true, email: true, name: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMine(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestStatusDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException(`BorrowRequest ${id} not found`);
    }

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : existing.dueDate;
    let returnDate = existing.returnDate;
    let fineAmount = existing.fineAmount;

    if (dto.status === BorrowStatus.RETURNED) {
      returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      if (dueDate) {
        fineAmount = calculateFine(dueDate, returnDate, dto.ratePerDay ?? 1.5);
      }
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status: dto.status,
        dueDate,
        returnDate,
        fineAmount,
      },
      include: {
        book: true,
        user: { select: { id: true, email: true, name: true } },
      },
    });
  }
} 
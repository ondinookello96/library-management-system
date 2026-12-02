// api/src/bookings/bookings.service.ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBookingDto,
  UpdateBookingStatusDto,
} from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime()) ||
      endTime <= startTime
    ) {
      throw new BadRequestException('endTime must be strictly after startTime');
    }

    // Ensure space exists (supports matching by UUID id or unique name)
    let space = await this.prisma.space.findFirst({
      where: { OR: [{ id: dto.spaceId }, { name: dto.spaceId }] },
    });
    if (!space) {
      space = await this.prisma.space.create({
        data: { name: dto.spaceId, capacity: 4 },
      });
    }

    // Conflict check via Prisma findFirst for overlapping active bookings
    const overlapping = await this.prisma.booking.findFirst({
      where: {
        spaceId: space.id,
        status: { not: BookingStatus.CANCELLED },
        AND: [
          { startTime: { lt: endTime } },
          { endTime: { gt: startTime } },
        ],
      },
    });

    if (overlapping) {
      throw new ConflictException(
        'This study space is already booked during the selected time slot.',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: space.id,
        startTime,
        endTime,
        notes: dto.notes,
      },
      include: {
        space: true,
        user: { select: { id: true, email: true, name: true } },
      },
    });
  }

  async findAllSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  async findAllForAdmin() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, email: true, name: true, role: true } },
      },
      orderBy: { startTime: 'desc' },
    });
  }

  async findMine(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { startTime: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto) {
    const existing = await this.prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Booking ${id} not found`);
    }
    return this.prisma.booking.update({
      where: { id },
      data: { status: dto.status },
      include: { space: true },
    });
  }
} 
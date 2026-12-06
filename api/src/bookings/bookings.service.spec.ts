import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  let service: BookingsService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      space: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      booking: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };
    service = new BookingsService(prismaMock);
  });

  it('throws BadRequestException when endTime is before or equal to startTime', async () => {
    const startTime = '2026-12-15T11:00:00.000Z';

    await expect(
      service.create('user-1', {
        spaceId: 'space-1',
        startTime,
        endTime: '2026-12-15T10:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create('user-1', {
        spaceId: 'space-1',
        startTime,
        endTime: startTime,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ConflictException when the space is already booked during the requested interval', async () => {
    const startTime = '2026-12-15T10:00:00.000Z';
    const endTime = '2026-12-15T12:00:00.000Z';
    prismaMock.space.findFirst.mockResolvedValue({
      id: 'space-1',
      name: 'Quiet Study Pod A',
    });
    prismaMock.booking.findFirst.mockResolvedValue({
      id: 'existing-booking',
      spaceId: 'space-1',
      startTime: new Date('2026-12-15T09:00:00.000Z'),
      endTime: new Date('2026-12-15T11:00:00.000Z'),
    });

    await expect(
      service.create('user-2', {
        spaceId: 'space-1',
        startTime,
        endTime,
      }),
    ).rejects.toThrow(ConflictException);

    expect(prismaMock.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 'space-1',
        status: { not: 'CANCELLED' },
        AND: [
          { startTime: { lt: new Date(endTime) } },
          { endTime: { gt: new Date(startTime) } },
        ],
      },
    });
  });

  it('creates a booking when no overlapping active booking exists', async () => {
    prismaMock.space.findFirst.mockResolvedValue({
      id: 'space-1',
      name: 'Quiet Study Pod A',
    });
    prismaMock.booking.findFirst.mockResolvedValue(null);
    prismaMock.booking.create.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      spaceId: 'space-1',
      status: 'CONFIRMED',
    });

    const result = await service.create('user-1', {
      spaceId: 'space-1',
      startTime: '2026-12-15T13:00:00.000Z',
      endTime: '2026-12-15T15:00:00.000Z',
    });

    expect(result.status).toBe('CONFIRMED');
    expect(prismaMock.booking.create).toHaveBeenCalledTimes(1);
  });
});

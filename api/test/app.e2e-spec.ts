import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { Role } from '@prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Library Management System (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let patronToken: string;
  let librarianToken: string;
  let testBookId: string;
  let testSpaceId: string;
  let testGenreId: string;
  let borrowRequestId: string;

  const testRunId = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const patronEmail = `e2e_patron_${testRunId}@library.test`;
  const librarianEmail = `e2e_librarian_${testRunId}@library.test`;
  const password = 'Password123!';

  beforeAll(async () => {
    jest.unstable_mockModule('@nestjs/throttler', () => {
      class TestThrottlerModule {}

      return {
        ThrottlerModule: {
          forRoot: () => ({ module: TestThrottlerModule }),
        },
        ThrottlerGuard: class TestThrottlerGuard {
          canActivate() {
            return true;
          }
        },
        Throttle: () => () => undefined,
      };
    });

    const { AppModule } = await import('../src/app.module');
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();

    prisma = app.get(PrismaService);

    const patronRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: patronEmail, password, name: 'E2E Patron' })
      .expect(201);
    patronToken = patronRes.body.access_token;

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: librarianEmail, password, name: 'E2E Librarian' })
      .expect(201);

    await prisma.user.update({
      where: { email: librarianEmail },
      data: { role: Role.LIBRARIAN },
    });

    const libLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: librarianEmail, password })
      .expect(201);
    librarianToken = libLogin.body.access_token;

    const genre = await prisma.genre.create({
      data: { name: `E2E Testing ${testRunId}` },
    });
    testGenreId = genre.id;

    const book = await prisma.book.create({
      data: {
        title: 'Clean Architecture E2E',
        author: 'Robert C. Martin',
        isbn: `978-${Date.now()}-${testRunId}`,
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
    });
    testBookId = book.id;

    const space = await prisma.space.create({
      data: { name: `E2E Pod ${testRunId}`, capacity: 2 },
    });
    testSpaceId = space.id;
  });

  afterAll(async () => {
    try {
      if (prisma) {
        if (testBookId) {
          await prisma.review.deleteMany({ where: { bookId: testBookId } });
          await prisma.borrowRequest.deleteMany({
            where: { bookId: testBookId },
          });
        }
        if (testSpaceId) {
          await prisma.booking.deleteMany({ where: { spaceId: testSpaceId } });
        }
        if (testBookId) {
          await prisma.book.deleteMany({ where: { id: testBookId } });
        }
        if (testSpaceId) {
          await prisma.space.deleteMany({ where: { id: testSpaceId } });
        }
        if (testGenreId) {
          await prisma.genre.deleteMany({ where: { id: testGenreId } });
        }
        await prisma.user.deleteMany({
          where: { email: { in: [patronEmail, librarianEmail] } },
        });
      }
    } finally {
      try {
        if (prisma) {
          await prisma.$disconnect();
        }
      } finally {
        if (app) {
          await app.close();
        }
      }
    }
  });

  it('allows patrons to create borrow requests and restricts admin routes to librarians', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ bookId: testBookId })
      .expect(201);

    borrowRequestId = createRes.body.id;
    expect(createRes.body.status).toBe('PENDING');

    await request(app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${patronToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .get('/borrow-requests')
      .set('Authorization', `Bearer ${librarianToken}`)
      .expect(200);
  });

  it('allows a librarian to approve and mark a late return with an auto-calculated fine', async () => {
    await request(app.getHttpServer())
      .patch(`/borrow-requests/${borrowRequestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({ status: 'APPROVED' })
      .expect(200);

    const returnDate = new Date();
    const pastDueDate = new Date(
      returnDate.getTime() - 3 * 24 * 60 * 60 * 1000,
    );
    const returnRes = await request(app.getHttpServer())
      .patch(`/borrow-requests/${borrowRequestId}`)
      .set('Authorization', `Bearer ${librarianToken}`)
      .send({
        status: 'RETURNED',
        dueDate: pastDueDate.toISOString(),
        returnDate: returnDate.toISOString(),
        ratePerDay: 2,
      })
      .expect(200);

    expect(returnRes.body.status).toBe('RETURNED');
    expect(returnRes.body.fineAmount).toBeGreaterThanOrEqual(6);
  });

  it('books an available space and returns 409 Conflict on an overlapping reservation', async () => {
    const startTime = '2027-03-10T09:00:00.000Z';
    const endTime = '2027-03-10T11:00:00.000Z';

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({ spaceId: testSpaceId, startTime, endTime })
      .expect(201);

    await request(app.getHttpServer())
      .post('/bookings')
      .set('Authorization', `Bearer ${patronToken}`)
      .send({
        spaceId: testSpaceId,
        startTime: '2027-03-10T10:00:00.000Z',
        endTime: '2027-03-10T12:00:00.000Z',
      })
      .expect(409);
  });
});

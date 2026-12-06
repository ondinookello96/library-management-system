const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient, Role } = require('@prisma/client');

async function main() {
  if (process.env.RUN_SMOKE_TEST_SETUP !== 'true') {
    return;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be set to run smoke-test setup.');
  }

  const librarianEmail = process.env.SMOKE_TEST_LIBRARIAN_EMAIL?.trim();

  const prisma = new PrismaClient({
    adapter: new PrismaPg(process.env.DATABASE_URL),
  });

  try {
    const genre = await prisma.genre.upsert({
      where: { name: 'Smoke Test' },
      update: {},
      create: {
        name: 'Smoke Test',
        description: 'Sample catalog data for the live smoke test.',
      },
    });

    await prisma.book.upsert({
      where: { isbn: 'SMOKE-TEST-BOOK-20261206' },
      update: {},
      create: {
        title: 'Smoke Test Book',
        author: 'Library Management System',
        isbn: 'SMOKE-TEST-BOOK-20261206',
        totalCopies: 3,
        availableCopies: 3,
        genreId: genre.id,
      },
    });

    await prisma.space.upsert({
      where: { name: 'Smoke Test Study Room' },
      update: {},
      create: {
        name: 'Smoke Test Study Room',
        capacity: 4,
        description: 'Sample study room for the live smoke test.',
      },
    });

    if (librarianEmail) {
      const { count } = await prisma.user.updateMany({
        where: { email: librarianEmail },
        data: { role: Role.LIBRARIAN },
      });
      if (count === 0) {
        throw new Error(
          `No account found for ${librarianEmail}. Register that account before promoting it.`,
        );
      }
    }

    console.log('Smoke-test genre, book, study room, and optional librarian are ready.');
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((error) => {
    console.error('Smoke-test setup failed:', error);
    process.exitCode = 1;
  });

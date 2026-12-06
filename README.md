# Library Management System

A full-stack library application for discovering books, managing borrowing and study-space bookings, and sharing patron reviews.

## Project Overview and UN SDG 4

The project supports **UN Sustainable Development Goal 4: Quality Education** by making a catalog of learning resources easier to discover and by providing tools to manage access to books and study spaces. It is an educational software project; it does not claim formal affiliation with the United Nations or measured SDG impact.

## Features

- Browse, search, sort, and filter the book catalog by genre.
- JWT authentication with Patron and Librarian roles.
- Submit and manage book-borrowing requests; librarians can approve and update returns.
- Calculate overdue fines when a librarian records a returned book.
- Book and manage study-space reservations, with overlapping active bookings rejected.
- Save books to a browser-based reading list.
- **Book Reviews & Star Ratings:** patrons can leave a 1–5 star rating and optional comment. A patron's review is upserted, so they can update it; the book page shows reviews and the average rating.

## Technology Stack

- **API:** NestJS, Prisma ORM 7, PostgreSQL, JWT, class-validator
- **Client:** React, Vite, React Router
- **Testing:** Jest, ts-jest, Supertest
- **Deployment configuration:** Render for PostgreSQL and the API; Vercel for the client

## Screenshots

The following screenshots were captured from the live Vercel deployment using the production API and smoke-test records.

![Live catalog home with search, genre filters, and the smoke-test book](docs/screenshots/live-catalog.png)

![Live book details showing its average star rating and patron review](docs/screenshots/live-book-detail-reviews.png)

![Live reading list with the borrow-request submission action](docs/screenshots/live-reading-list-borrow.png)

![Live study-space booking form](docs/screenshots/live-space-booking.png)

![Live librarian dashboard with a borrow request and study-space booking](docs/screenshots/live-librarian-admin.png)

## Live Deployed URLs

- **Frontend (Vercel):** [https://library-management-system-five-gules.vercel.app](https://library-management-system-five-gules.vercel.app)
- **Backend API (Render):** [https://library-management-api-z7qt.onrender.com](https://library-management-api-z7qt.onrender.com)

The API and frontend are deployed on their free plans. The Render PostgreSQL instance is a temporary free database scheduled to expire on **January 5, 2027** unless upgraded. The free API instance also spins down during inactivity, which can delay its first response.

The frontend is publicly accessible without a Vercel account; patron and librarian actions still require signing in to the application.

### Quick Live Smoke Test

Open the [live frontend](https://library-management-system-five-gules.vercel.app), search for **Smoke Test Book**, sign in to leave a star review and submit a borrow request, try booking **Smoke Test Study Room**, and visit `/admin` with the smoke-test librarian account.

The sample records are created by the non-destructive `seed:smoke-test` setup. Do not run the regular `api/prisma/seed.ts` against production; it deletes existing users, books, genres, and reviews.

## Local Setup

### Prerequisites

- Node.js and npm compatible with the versions in the project manifests
- A running PostgreSQL instance and an empty or development database

### API

In PowerShell, from the repository root:

```powershell
Set-Location api
npm install
Copy-Item .env.example .env
```

Edit `api/.env` and set `DATABASE_URL` to your PostgreSQL connection string and `JWT_SECRET` to a long, private value. Keep only one `JWT_SECRET` entry in the file, and do not commit `.env`.

Then generate Prisma Client, apply the checked-in migrations, and start the API:

```powershell
npx --no-install prisma generate
npx --no-install prisma migrate deploy
npm run start:dev
```

The API listens on port `3000` by default. `PORT` can override it.

### Client

In a second terminal, from the repository root:

```powershell
Set-Location client
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL` in `client/.env` to the API origin, normally `http://localhost:3000`. Vite prints the client URL when it starts, normally `http://localhost:5173`.

### Tests and Builds

```powershell
Set-Location api
npm test -- --runInBand
npm run test:e2e -- --runInBand
npm run build
```

The E2E suite requires a migrated PostgreSQL database and creates then removes its own test records. The seed script is destructive: it deletes reviews, books, genres, and users before inserting catalog data. Run it only against a disposable, empty development database.

## Data Model

Books reference a normalized `Genre` row rather than duplicating genre details. Foreign keys preserve relational integrity. Reviews reference both books and users, and a unique `[bookId, userId]` constraint enforces one review per patron per book.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the Render and Vercel deployment checklist and [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the solo contribution log.

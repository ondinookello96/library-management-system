# Solo Contribution Log

This log summarizes the solo implementation, testing, and live deployment of the Library Management System. The public frontend is hosted on Vercel and the API and PostgreSQL database are hosted on Render.

- **Live frontend:** https://library-management-system-five-gules.vercel.app
- **Live API:** https://library-management-api-z7qt.onrender.com
- **Live deployment screenshots:** [docs/screenshots/](docs/screenshots/)

## Backend Architecture

- Structured the API as NestJS modules with controllers and services for authentication, books, genres, borrowing, bookings, and reviews.
- Added JWT-protected patron actions and role-guarded librarian operations.
- Applied request validation with NestJS `ValidationPipe` and `class-validator`.

## Database Modeling

- Modeled users, roles, genres, books, borrow requests, study spaces, bookings, and reviews in Prisma with PostgreSQL relations and referential actions.
- Normalized genres into a separate relation from books.
- Enforced one review per book and patron with a composite unique constraint.
- Added Prisma migrations and configured the CLI/client versions for production migration runs.

## Frontend State and Routing

- Built the React/Vite client with React Router routes for the catalog, book details, login, registration, reading list, bookings, and librarian dashboard.
- Implemented authentication state and a browser-backed reading-list context.
- Added catalog search, genre filtering, and sorting.
- Added the Vercel SPA rewrite required for direct navigation and refreshes on client-side routes.

## Reviews and Ratings

- Implemented review DTO validation for integer ratings from 1 to 5 and optional text comments.
- Added review listing with average-rating aggregation and per-patron upsert behavior in the API.
- Added the book-detail UI for average stars, existing reviews, and authenticated review submission.

## Automated Testing

- Added unit coverage for fine calculation and booking interval-conflict handling.
- Added E2E coverage for patron/librarian authorization, late-return fines, and overlapping booking conflicts.
- Configured Jest/ts-jest for the ESM-based NestJS dependencies and Supertest requests.
- Ensured E2E cleanup removes test records and disconnects Prisma after the suite.

## Cloud Deployment Preparation

- Configured API startup to use the injected port, bind to `0.0.0.0`, and enable credentialed CORS from `FRONTEND_URL`.
- Deployed the PostgreSQL database and NestJS API to Render; configured production environment variables and migration-on-start behavior.
- Deployed the React/Vite client to Vercel with SPA rewrites for direct route navigation.
- Configured CORS for the deployed frontend, enabled public access by disabling Vercel's deployment sign-in requirement, and retained application JWT/RBAC protection.
- Created an idempotent, environment-gated smoke-test setup for a sample book, study room, and librarian role; removed the setup flags after the initial deployment.
- Rotated the exposed PostgreSQL credential, updated the API connection string, revoked the old credential, and verified the API remained healthy.
- Captured five screenshots from the live deployment for the capstone README.
- Documented service configuration, environment variables, migration steps, deployment issues, and production caveats in `DEPLOYMENT.md`.

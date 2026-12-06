# Solo Contribution Log

This log summarizes the solo implementation and deployment preparation recorded in the repository. Cloud services have not yet been provisioned, so deployment work below refers to configuration and documentation rather than a live release.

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
- Added a production start script that applies committed Prisma migrations before launching the compiled API.
- Added Vercel SPA routing configuration and documented Render PostgreSQL, Render API, and Vercel client settings.
- Recorded deployment environment variables, migration requirements, testing caveats, and the destructive behavior of the current seed script.
- Prepared local UI screenshots for the README; they use representative sample API responses and are not live-deployment captures.

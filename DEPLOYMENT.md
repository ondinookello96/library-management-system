# Deployment Guide

This project uses **Render PostgreSQL + Render Web Service + Vercel**. The production services are live:

- **Frontend:** [https://library-management-system-five-gules.vercel.app](https://library-management-system-five-gules.vercel.app)
- **API:** [https://library-management-api-z7qt.onrender.com](https://library-management-api-z7qt.onrender.com)
- **Database:** Render free PostgreSQL, 1 GB, scheduled to expire on **January 5, 2027** unless upgraded. The free API instance spins down after inactivity.

The API's production migrations have been applied. The Render API allows both the current Vercel frontend and the previous frontend origin.
The Vercel deployment is public; Vercel Authentication is disabled for this project. Application authentication and role-based API access remain enabled.

## 1. Prepare the Repository

1. Review the environment variables below and keep all secrets out of Git.
2. Commit and push the API, client, deployment config, and Prisma migration files to GitHub.
3. Ensure `api/prisma/migrations/` is tracked. In particular, the `20261206110112_update_reviews` migration adds the unique book/patron review constraint. Prisma deploys only migrations present in the deployed checkout.
4. If the target database already contains reviews, check for duplicate `(bookId, userId)` pairs before applying this migration; the unique index will fail if duplicates exist.

## 2. Create PostgreSQL on Render

1. Create a PostgreSQL database in Render and choose a region close to the API service.
2. Copy the database's **internal** connection URL for use by a Render service in the same region.
3. Keep the connection string private. Configure it as `DATABASE_URL` on the API service, not in source control.

## 3. Deploy the API on Render

1. Create a Render Web Service connected to the repository.
2. Set **Root Directory** to `api`.
3. Set the build command:

   ```sh
   npm install && npx prisma generate && npm run build
   ```

4. Set the start command:

   ```sh
   npm run start:prod
   ```

   The production script runs `npx --no-install prisma migrate deploy`, invokes the gated smoke-test setup, then starts `node dist/src/main.js`.

5. Configure these service environment variables:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | Render PostgreSQL internal connection URL |
   | `JWT_SECRET` | Strong, randomly generated secret |
   | `FRONTEND_URL` | Exact Vercel origin, for example `https://your-project.vercel.app` |
   | `PORT` | Leave to Render; the API reads the injected value and falls back to `3000` locally |

   `FRONTEND_URL` accepts comma-separated origins. Do not include URL paths. The current production value includes `https://library-management-system-qrkvzb30x-ondinookello96.vercel.app` and `https://library-management-system-five-gules.vercel.app`. The API's fallback allows any origin when this variable is unset, so do not leave it unset in production.

6. Deploy the API and note its Render origin, for example `https://your-api.onrender.com`.

## 4. Deploy the Client on Vercel

1. Import the same GitHub repository into Vercel.
2. Set **Root Directory** to `client`.
3. Set **Build Command** to `npm run build` and **Output Directory** to `dist`.
4. Configure this environment variable for the relevant Vercel environments:

   | Variable | Value |
   | --- | --- |
   | `VITE_API_URL` | Render API origin, without a trailing slash |

5. Deploy the client and note its Vercel origin.
6. Update the Render API's `FRONTEND_URL` to the Vercel origin and redeploy the API.
7. For a public capstone/demo site, open **Project Settings → Deployment Protection** and disable **Require Log In** under Vercel Authentication. This removes the Vercel team sign-in wall; it does not disable the application's own login or authorization.

`client/vercel.json` rewrites client-side routes to `/index.html`, so refreshing routes such as `/login`, `/reading-list`, and `/admin` returns the React application instead of a static-host 404.

## 5. Smoke-Test Data and Staff Access

The regular `api/prisma/seed.ts` is destructive: it deletes existing reviews, books, genres, and users. Never run it against production.

For a demo/smoke-test environment, the separate `api/prisma/seed-smoke-test.cjs` script uses idempotent upserts for a sample genre, book, and study room. It only runs when `RUN_SMOKE_TEST_SETUP=true`. To promote an account to Librarian, first register it through the app with a password you choose, then set `SMOKE_TEST_LIBRARIAN_EMAIL` to that exact email. The script changes only that account's role; it never creates or resets passwords.

1. Register a dedicated account through the frontend using a password you choose.
2. Set `RUN_SMOKE_TEST_SETUP=true` and optionally `SMOKE_TEST_LIBRARIAN_EMAIL` to the registered email on the API service.
3. Deploy and wait until the API reports a successful deployment. The fixtures remain in the database; the script never deletes records.
4. Remove `RUN_SMOKE_TEST_SETUP` and `SMOKE_TEST_LIBRARIAN_EMAIL` from Render and redeploy. This prevents the bootstrap from running on future starts.
5. Use a separate patron account to test reviews, borrowing, and bookings; use the promoted account for `/admin`.

The flag is checked on every API startup, so remove it after the successful setup deployment. For non-demo production systems, use a separate staging database and do not keep test fixtures in the live catalog.

## Resolved Development and Deployment Issues

- **Prisma CLI resolution:** Prisma CLI and `@prisma/client` are aligned at Prisma 7.10.1. The CLI is a production dependency because migrations run during startup, and `npx --no-install` prevents an implicit download or accidental use of a different global CLI.
- **Jest and ESM:** NestJS dependencies use ESM while the API project uses TypeScript. Jest runs with `--experimental-vm-modules`; `ts-jest` uses ESM output (`module: ESNext`). The E2E suite mocks only the throttler to avoid its CommonJS/ESM interop failure in Jest; rate limiting itself is not covered by those E2E assertions.
- **CORS and dynamic ports:** `api/src/main.ts` listens on the platform-provided `PORT` and binds to `0.0.0.0`. Set `FRONTEND_URL` to the deployed frontend origin; multiple allowed origins can be comma-separated.
- **React Router refreshes:** Vercel needs a rewrite to serve the SPA entry point for client-side routes. This is configured in `client/vercel.json`.
- **Vercel sign-in wall:** Deployment Protection's **Require Log In** setting initially redirected visitors to Vercel SSO. It was disabled so the production frontend is publicly accessible; application-level patron and librarian authentication remains in place.

## Release Checklist

- [x] All required Prisma migrations are committed and present in the deployed checkout.
- [x] Render `DATABASE_URL` and `JWT_SECRET` are configured privately.
- [x] The database has been migrated by the production start command.
- [x] Vercel `VITE_API_URL` points to the Render API origin.
- [x] Render `FRONTEND_URL` matches the deployed Vercel origin.
- [x] Vercel deployment allows public access without requiring a Vercel account.
- [x] API and client builds pass; both deployments are live.
- [x] `README.md` contains the live service origins.
- [x] Temporary smoke-test bootstrap environment variables were removed after setup.
- [ ] Upgrade or replace the temporary PostgreSQL database before January 5, 2027.

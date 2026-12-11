# Technically

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

**A workforce platform built for industrial organizations and technicians.** Technically focuses on industry-specific hiring, connecting industrial employers with skilled technicians through machinery- and skill-aware profiles, job discovery, and employer workspaces.

## Features

- **English and Arabic interface** with locale-aware routes and right-to-left Arabic layouts, plus a **dark and light theme** toggle.
- **Employer workspaces** for managing company profiles, teams, machinery, job postings, and applications.
- **Industrial job and technician matching** using machine category, specific machinery, experience, and location filters for employer candidate search; job-based matching is available on Pro and Enterprise plans.
- **Worker profiles and job search** with machine skills, job discovery, applications, and saved jobs.
- **Plan-based subscriptions** with Stripe Checkout, plan changes, billing-period cancellation, and limits for active jobs, job postings, and company members.
- **Company and platform analytics** for machinery supply and demand, recruitment, revenue, user growth, and subscription activity.
- **Platform administration** for managing users, companies, plans, and subscriptions.
- **Transactional billing updates** with signed webhook verification, duplicate-event protection, and scheduled provider reconciliation.
- **Public job availability** checks prevent expired or closed jobs from appearing in public details or accepting applications, while authorized employer and platform-admin workflows retain access.

See [Billing and subscription behavior](server/BILLING.md) for the payment lifecycle and implementation details.

## Architecture and security

- **Hybrid Next.js rendering** uses Server Components for routes, layouts, and metadata, with Client Components for interactive workflows. Dashboard data is fetched client-side through the API client and TanStack Query.
- **Next.js backend-for-frontend (BFF)** routes handle browser login, refresh, session, and logout flows. Access and refresh tokens use `HttpOnly` cookies, and the BFF rotates them during refresh.
- **Rate limiting** applies global and sensitive-endpoint limits in the API. Redis provides shared counters across server instances, with an in-memory fallback. Login and refresh requests forwarded by the BFF include a signed client IP that the API validates instead of trusting arbitrary forwarding headers. The API reuses its Redis connection and recovery service for server-side response caching.
- **Client request caching** uses TanStack Query to cache API data and invalidate affected queries after mutations.
- **Generated API contracts** use NestJS OpenAPI documentation with Orval to generate Axios/React Query hooks and Zod schemas for the client.
- **Modular API design** separates domain services from persistence behind repository interfaces, keeping core workflows testable independently of TypeORM adapters.
- **Transactional domain updates** protect subscription webhooks, job publishing limits, and company membership limits from duplicate or concurrent operations.

## Redis caching and scheduled maintenance

The API uses Redis as an optional read cache. Redis outages fall back to PostgreSQL for cached reads, while rate limiting retains its in-memory fallback.

- Cache entries are limited to **128 KiB**. Invalidations are attempted immediately; a failed invalidation gets one asynchronous retry after five seconds, with the entry's TTL as the fallback.

Daily job expiration, local subscription expiration, and paid-subscription reconciliation run at **03:00 Africa/Cairo**. The schedule uses the named timezone so Cairo daylight-saving changes are handled by timezone rules. Startup catch-up runs due maintenance after the API starts, which supports hosting environments that sleep between requests. Reconciliation state is recorded in the `maintenance_state` table as a UTC `timestamptz`; incomplete provider reconciliation leaves the scheduled occurrence due for a later retry. Provider data remains authoritative for paid subscription status.

## Technology stack

| Area            | Technologies                                                        |
| --------------- | ------------------------------------------------------------------- |
| Web client      | Next.js App Router, React, TypeScript, Tailwind CSS, TanStack Query |
| API             | NestJS, TypeScript, TypeORM                                         |
| Data and jobs   | PostgreSQL, Redis                                                   |
| Payments        | Stripe                                                              |
| Email and media | Brevo, Cloudinary                                                   |
| Local services  | Docker Compose                                                      |

## Project structure

```text
client/                         Next.js web client
  src/app/                      Localized routes, layouts, and route handlers
  src/features/                 Feature pages, components, and client logic
  src/shared/                   API clients, shared UI, state, and i18n
  tests/                        Client regression checks
server/                         NestJS API
  src/features/                 Business feature modules
    jobs/
      domain/                   Job model, enums, and repository interfaces
      infrastructure/           TypeORM entities and repository implementations
      constants/                Job cache keys
      dto/                      Request and response contracts
      jobs.controller.ts        HTTP endpoints
      jobs.service.ts            Application and domain workflows
      jobs.module.ts             Dependency injection wiring
    billing/
      domain/                   Subscription models and repository contracts
      infrastructure/           TypeORM persistence adapters
      services/                 Subscription and reconciliation workflows
      controllers/              Billing and payment webhook endpoints
      dto/                      Billing API contracts
    machines/constants/         Machine catalog cache key
    machine-categories/constants/ Category catalog cache key

    ...                         Other modules include auth, users, companies,
                                applications, and worker-profiles

  src/common/                   Shared guards, filters, interceptors, Redis, and utilities
  src/config/                   Environment loading and validation
  src/integrations/             Stripe, mail, and storage integrations
  src/database/migrations/      Versioned TypeORM migrations
  src/database/seeds/           Demo and admin seed commands
scripts/                        Repository checks
```

## Requirements

- Node.js 26.x and npm
- Git
- Docker Desktop with Docker Compose (recommended for local PostgreSQL and Redis)
- Stripe test credentials and six test price IDs for starting the API

Brevo and Cloudinary credentials can be left blank locally if you are not testing email or media uploads. PostgreSQL and Redis can also be run outside Docker if you configure the matching connection settings.

## Clone and install

```powershell
git clone <repository-url>
cd technically

cd client
npm ci

cd ../server
npm ci
```

The client and API are separate npm projects, so install their dependencies from their respective folders. Both package manifests require Node.js 26.x.

## Configure local environment

Create the client and server environment files from their examples:

```powershell
Copy-Item server/.env.example server/.env.development
Copy-Item client/.env.example client/.env
```

Edit `server/.env.development` and set local database credentials, distinct JWT secrets, Stripe test secret and webhook keys, checkout success and cancel URLs, and all six Stripe test price IDs. Stripe configuration is validated when the API starts. For the Compose database, the example uses `localhost:5433`. Set seed passwords when you plan to run the seed commands.

Edit `client/.env` and set:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

The client also supports Next.js's `.env.local` convention. The `RATE_LIMIT_FORWARDING_SECRET` value in the client environment must match the server value; in production both must be at least 32 characters. Keep real environment files and credentials out of Git.

## Run locally

Start the local PostgreSQL and Redis services from the `server` directory:

```powershell
cd server
docker compose --env-file .env.development up -d
```

Compose starts PostgreSQL 18 on host port 5433 and Redis on port 6379. With `REDIS_URL` blank, local API rate limiting uses its in-memory store.

Start the API in one terminal. Development schema synchronization is enabled by default; set `DATABASE_SYNCHRONIZE=true` or leave it unset in development. This creates or updates the local schema, so no migration is needed for a new development database.

```powershell
cd server
npm run start:dev
```

Start the web client in a second terminal:

```powershell
cd client
npm run dev
```

Open <http://localhost:3000>. The API runs at <http://localhost:5000>; Swagger documentation is available at <http://localhost:5000/api/docs> outside production mode.

### Seed development data

After the API has initialized the schema, run the desired seed commands from `server`:

```powershell
npm run seed:demo-data
npm run seed:admin
```

Set `SEED_INITIAL_PASSWORD` for demo accounts and `SEED_INITIAL_ADMIN_PASSWORD` for the optional Platform Admin account. The development admin email defaults to `admin@tech.com`; override it with `SEED_ADMIN_EMAIL`. Seeds run only when explicitly invoked. See [server/DEVELOPMENT_SEEDING.md](server/DEVELOPMENT_SEEDING.md) for reruns, dry runs, and intentional one-off production seeding.

## Production database and deployment

Set `DATABASE_SYNCHRONIZE=false` in production. The running API uses `DATABASE_URL_POOLED`; migrations use the direct `DATABASE_URL`. Apply pending migrations from a machine that can reach the target database before deploying API code that requires the new schema:

```powershell
cd server
$env:DATABASE_URL = '<direct-postgresql-url-for-the-target-database>'
npm run build
npm run migration:verify-target
npm run migration:show
npm run migration:run
Remove-Item Env:DATABASE_URL
```

The migration command checks that the connected database name matches the URL and that the schema is `public`. Read the printed target before applying changes. See [server/DATABASE_MIGRATIONS.md](server/DATABASE_MIGRATIONS.md) for generating, reviewing, applying, and reverting migrations.

Deploy `client` and `server` as separate services using their respective folders and npm scripts. Configure production values from [client/.env.example](client/.env.example) and [server/.env.example](server/.env.example). Production needs PostgreSQL, Redis, JWT secrets, Stripe live configuration, the public client origin, a 32-character `RATE_LIMIT_ACCOUNT_HASH_SECRET`, and matching 32-character `RATE_LIMIT_FORWARDING_SECRET` values in both services. Use the pooled database URL for API traffic and the direct URL for migrations or explicitly requested one-off production seed commands. Do not store seed passwords in the deployment service's persistent environment.

## Useful commands

| Directory | Command                   | Purpose                                  |
| --------- | ------------------------- | ---------------------------------------- |
| `client`  | `npm run dev`             | Start the web client locally             |
| `client`  | `npm run build`           | Build the production client              |
| `client`  | `npm run check:i18n`      | Check English and Arabic dictionaries    |
| `server`  | `npm run start:dev`       | Start the API in watch mode              |
| `server`  | `npm run build`           | Compile the API                          |
| `server`  | `npm run migration:show`  | Show migration status for `DATABASE_URL` |
| `server`  | `npm run test`            | Run API unit tests                       |

## Configuration and operations guides

- [Database migrations](server/DATABASE_MIGRATIONS.md)
- [Development and production seeding](server/DEVELOPMENT_SEEDING.md)
- [Billing and subscription behavior](server/BILLING.md)
- [Server environment template](server/.env.example)
- [Client environment template](client/.env.example)

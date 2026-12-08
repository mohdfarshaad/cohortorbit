# CohortOrbit

CohortOrbit is a web learning platform with separate student and instructor experiences. Instructors can create and publish courses with lessons and quizzes; students can browse the catalog, enroll, follow lesson progress, and purchase courses through Razorpay.

## Screenshots

### Student experience

**Home page**

![CohortOrbit home page](docs/screenshots/learn/home.png)

**Course details and enrollment**

![CohortOrbit course details](docs/screenshots/learn/course-details.png)

**Lesson player and learning progress**

![CohortOrbit lesson player](docs/screenshots/learn/lesson-player.png)

**Cohort**

![CohortOrbit quiz interface](docs/screenshots/learn/cohort.png)

**Checkout**

![CohortOrbit payment success](docs/screenshots/learn/checkout.png)

### Instructor experience

**Instructor dashboard**

![CohortOrbit instructor dashboard](docs/screenshots/studio/studio.png)

**Course editor**

![CohortOrbit course editor](docs/screenshots/studio/courses.png)

**Student Enrollments Viewer**

![CohortOrbit course editor](docs/screenshots/studio/enrollments.png)

**Cohorts**

![CohortOrbit course editor](docs/screenshots/studio/cohorts.png)

**Orders**

![CohortOrbit course editor](docs/screenshots/studio/orders.png)

## What it includes

- Student and instructor registration, login, and role-specific dashboards.
- Course catalog and instructor course creation, editing, publishing, and media
  uploads.
- Course enrollment, lesson progress tracking, and quizzes.
- Billing details, order records, and Razorpay checkout/payment verification.
- PostgreSQL persistence through Prisma, with a checked-in initial migration.

## Technology

| Area               | Technologies                                                  |
| ------------------ | ------------------------------------------------------------- |
| Web client         | Next.js App Router, React, TypeScript, Tailwind CSS, Radix UI |
| API                | Express 5, TypeScript, Bun for development and tests          |
| Data               | PostgreSQL, Prisma                                            |
| Validation         | Zod                                                           |
| Media and payments | Cloudinary, Razorpay                                          |
| Authentication     | JWT access and refresh tokens in HTTP-only cookies            |

## Architecture

The frontend and backend are separate applications. The web client calls the
versioned REST API; the API stores application data in PostgreSQL and integrates
with Cloudinary for media and Razorpay for payments.

```mermaid
flowchart LR
  Browser["Browser<br/>Next.js / React"] -->|HTTP + cookies| API["Express API<br/>/api/v1"]
  API -->|Prisma| DB[("PostgreSQL")]
  API -->|media uploads| Cloudinary["Cloudinary"]
  API -->|orders / signature checks| Razorpay["Razorpay"]
  Razorpay -->|signed payment webhook| API
```

See [Architecture](docs/ARCHITECTURE.md) for modules, data relationships, and
request flows.

## Run locally

### Prerequisites

- Bun
- Node.js for running the compiled backend
- A PostgreSQL database
- Cloudinary and Razorpay accounts only if testing uploads or payments

There is no checked-in Docker Compose or local database provisioning
configuration; provide a PostgreSQL database separately.

### Configure

Copy the example environment files:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

On macOS/Linux, use `cp backend/.env.example backend/.env` and
`cp frontend/.env.example frontend/.env.local`.

Set `DATABASE_URL` and distinct `ACCESS_TOKEN_SECRET` and
`REFRESH_TOKEN_SECRET` values in `backend/.env`. The backend example includes
optional Cloudinary and Razorpay variables. Set `NEXT_PUBLIC_API_URL` in the
frontend environment to the API base URL, including `/api/v1`; the example
assumes the backend uses port 8000. Set `NEXT_PUBLIC_RAZORPAY_KEY_ID` only when
using checkout. Never put private credentials in `NEXT_PUBLIC_` variables.

### Install, migrate, and start

In one terminal:

```sh
cd backend
bun install
bun run prisma:generate
bun run prisma:migrate
bun run dev
```

In another terminal:

```sh
cd frontend
bun install
bun run dev
```

Open `http://localhost:3000`. The API base URL for this setup is
`http://localhost:8000/api/v1`. The backend CORS allowlist currently includes
`http://localhost:3000` and `https://cohortorbit.zyverce.com`; other frontend
origins require a backend configuration change in `backend/src/app.ts`.

For detailed environment, migration, and production commands see
[Development](docs/DEVELOPMENT.md).

## Tests and quality checks

Run the currently configured checks from the corresponding application
directory:

```sh
cd backend
bun run test
bun run build
```

```sh
cd frontend
bun run test
bun run lint
bunx tsc --noEmit
```

Both test suites currently exercise Zod schemas only; they do not cover
database-backed integration behavior or browser workflows. The frontend lint
command may report existing issues; check the current output before treating
it as a clean gate.

## Documentation

- [Project overview](docs/PROJECT_OVERVIEW.md) — purpose, current scope, and
  known limitations.
- [Architecture](docs/ARCHITECTURE.md) — component, data, and request-flow
  diagrams.
- [API reference](docs/API.md) — routes, access levels, payloads, and response
  conventions.
- [Development guide](docs/DEVELOPMENT.md) — setup, commands, migrations, and
  troubleshooting.
- [Contributing](CONTRIBUTING.md) — contributor workflow and checks.
- [Changelog](CHANGELOG.md) — release-note status.
- [Backend guide](backend/README.md) and [frontend guide](frontend/README.md).

## Project status

This repository contains the two application packages, one initial Prisma
migration, and schema-focused unit tests. It does not currently include
integration or end-to-end tests, a CI workflow, a published API specification,
or a declared roadmap. No license file is present; reuse and redistribution
terms have not been documented in this repository.

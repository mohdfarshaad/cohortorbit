# Development guide

This repository contains two independently installed applications. Run commands
from the relevant package directory (`backend/` or `frontend/`).

## Prerequisites

- Bun for dependency installation, development, and the test runner.
- Node.js for the backend's compiled production `start` script.
- PostgreSQL with a database available to the backend.
- Cloudinary and Razorpay accounts only for exercising media uploads or payment
  flows.

No Docker Compose, container setup, or PostgreSQL provisioning script is
checked in.

## Environment setup

Copy the templates:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

Use `cp` instead of `Copy-Item` on macOS/Linux.

### Backend variables

| Variable | Use |
|---|---|
| `PORT` | API listening port; example uses `8000`. |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma. |
| `ACCESS_TOKEN_SECRET` | Signing secret for access JWTs. |
| `REFRESH_TOKEN_SECRET` | Separate signing secret for refresh JWTs. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud identifier. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. |
| `RAZORPAY_KEY_ID` | Razorpay backend key ID. |
| `RAZORPAY_KEY_SECRET` | Razorpay backend secret. |
| `RAZORPAY_WEBHOOK_SECRET` | Secret used to verify Razorpay webhook signatures. |

Use separate, randomly generated token secrets per environment. Do not commit
real `.env` values. Cloudinary and Razorpay values can remain unset when only
running schema tests, but their features need valid provider credentials.

Prisma loads `DATABASE_URL` through `prisma.config.ts`, so the value must be
present when running Prisma commands, including client generation.

### Frontend variables

| Variable | Use |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL including `/api/v1`, for example `http://localhost:8000/api/v1`. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public payment key used by checkout in the browser. |

`NEXT_PUBLIC_` values are bundled into client-visible code; never put private
secrets in them. The backend CORS allowlist is hardcoded in
`backend/src/app.ts` and currently includes `http://localhost:3000` and
`https://cohortorbit.zyverce.com`. `CORS_ORIGIN` is not read by the code.

## Install and run

Install backend dependencies and prepare the database:

```sh
cd backend
bun install
bun run prisma:generate
bun run prisma:migrate
bun run dev
```

The development server runs on the configured `PORT`. In another terminal:

```sh
cd frontend
bun install
bun run dev
```

Next.js uses port 3000 by default. Browse to `http://localhost:3000`.

The optional Prisma seed command is `bunx prisma db seed`. The seed script
creates predefined demonstration records and credentials; do not run it against
a production database.

## Tests and checks

Backend, from `backend/`:

```sh
bun run test
bun run typecheck
bun run build
```

Frontend, from `frontend/`:

```sh
bun run test
bunx tsc --noEmit
bun run lint
```

Current automated tests cover Zod validation schemas. There are no configured
database integration tests, API contract tests, component tests, or
browser/end-to-end tests. The frontend lint command may report existing lint
findings in addition to new changes; inspect and distinguish them rather than
silently ignoring failures.

## Production builds

Build the backend from `backend/` and run the compiled output with Node.js:

```sh
bun run build
bun run start
```

Build and run the frontend from `frontend/`:

```sh
bun run build
bun run start
```

Apply committed production migrations with `bun run prisma:migrate` from
`backend/`. Configure CORS, cookie domains, `NODE_ENV`, database connectivity,
provider credentials, and the Razorpay webhook endpoint for the actual
deployment domains. Auth-cookie production settings currently include a
hardcoded `.cohortorbit.zyverce.com` domain.

## Troubleshooting

- **Prisma cannot load `DATABASE_URL`:** ensure `backend/.env` exists or the
  variable is exported in the shell before invoking Prisma commands.
- **Frontend cannot reach API:** confirm `NEXT_PUBLIC_API_URL` includes
  `/api/v1`, the backend is listening, and its CORS allowlist includes the
  frontend origin.
- **Login redirects or API calls fail:** check backend availability, cookie
  domain/secure settings, and that frontend requests include credentials.
- **Upload or checkout failures:** check provider credentials on the backend
  and the Razorpay public key on the frontend; the payment webhook also needs
  its configured secret and public callback URL.

# Backend

The backend is a TypeScript REST API built with Express 5. It uses PostgreSQL
through Prisma, Zod request validation, JWT authentication, Cloudinary media
uploads, and Razorpay payment flows.

## Quick start

From `backend/`, install dependencies and configure the environment:

```sh
bun install
```

Copy `.env.example` to `.env`. Set `DATABASE_URL`, `ACCESS_TOKEN_SECRET`, and
`REFRESH_TOKEN_SECRET`; add Cloudinary and Razorpay values for the corresponding
features. Generate the Prisma client, apply migrations, and start the API:

```sh
bun run prisma:generate
bun run prisma:migrate
bun run dev
```

The default example port is 8000, and API routes are prefixed with
`/api/v1`. See [Development](../docs/DEVELOPMENT.md) for all backend
configuration and commands, [API reference](../docs/API.md) for endpoint
details, and [Architecture](../docs/ARCHITECTURE.md) for module and data-flow
diagrams.

## Commands

| Command | Purpose |
|---|---|
| `bun run dev` | Run with Bun watch mode. |
| `bun run build` | Compile TypeScript into `dist/`. |
| `bun run start` | Run the compiled server with Node.js. |
| `bun run typecheck` | Run the TypeScript compiler. |
| `bun run test` | Run Bun schema unit tests. |
| `bun run prisma:generate` | Generate the Prisma client. |
| `bun run prisma:migrate` | Apply committed migrations. |

The current tests validate request schemas only. They do not connect to
PostgreSQL or call external providers.

## Current limitations

- The lesson router declares two `GET /:id`-shaped routes; the first route
  matches, making the single-lesson lookup route unreachable.
- The backend order schema requires `billingAddressId`, while the frontend
  allows it to be omitted. See the [API reference](../docs/API.md).
- Email-verification fields exist in the database model, but no verification
  API flow is implemented.

# Frontend

The frontend is a Next.js App Router application built with React, TypeScript,
and Tailwind CSS. It provides public landing and account pages, student learning
routes, and instructor course-management routes.

## Quick start

From `frontend/`, install dependencies and copy the environment template:

```sh
bun install
```

Set `NEXT_PUBLIC_API_URL` in `.env.local` to the backend base URL including
`/api/v1` (for example `http://localhost:8000/api/v1`). Set
`NEXT_PUBLIC_RAZORPAY_KEY_ID` to a public key only when testing checkout. Then
run:

```sh
bun run dev
```

Open `http://localhost:3000`. The backend must be running for authentication
and data-backed pages.

## Routes

- Public: `/learn`, `/learn/catalog`, and published course pages under
  `/learn/catalog/[slug]`; visitors can browse without an account.
- Account: `/login` and `/register`. A protected destination is preserved
  through sign-in and registration.
- Student: `/learn/courses`, enrolled course/lesson/quiz pages, checkout, and
  `/learn/settings`.
- Instructor: `/studio`, course create/edit pages, `/studio/enrollment`, and
  `/studio/settings`.

The `/` route redirects to `/learn`. Course pages and the player use the
existing API hooks; client-side access checks do not replace backend
authorization. See the [API reference](../docs/API.md) and
[Architecture](../docs/ARCHITECTURE.md) for backend integration and auth
behavior.

## Commands

| Command | Purpose |
|---|---|
| `bun run dev` | Start the development server. |
| `bun run build` | Create the production build. |
| `bun run start` | Serve the production build. |
| `bun run lint` | Run ESLint. |
| `bun run test` | Run schema tests with Bun. |
| `bunx tsc --noEmit` | Type-check the TypeScript project. |

Tests currently cover Zod schemas, not rendered components or browser flows.
See [Development](../docs/DEVELOPMENT.md) for full setup and
[Contributing](../CONTRIBUTING.md) for change workflow.

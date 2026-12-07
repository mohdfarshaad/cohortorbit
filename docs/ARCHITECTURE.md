# Architecture

## System context

CohortOrbit is split into a Next.js web application and an Express API. The
browser talks to the API over HTTP with cookies; the API uses Prisma to access
PostgreSQL and calls Cloudinary and Razorpay for media and payments.

```mermaid
flowchart LR
  Visitor["Student / instructor"] --> Browser["Browser"]
  Browser --> Next["Next.js App Router<br/>pages, proxy, providers"]
  Next -->|HTTP + credentials| API["Express API<br/>/api/v1"]
  API --> Auth["Domain routes and services"]
  Auth --> Prisma["Prisma Client"]
  Prisma --> DB[("PostgreSQL")]
  Auth -->|upload| Cloudinary["Cloudinary"]
  Auth -->|create order / verify| Razorpay["Razorpay"]
  Razorpay -->|signed webhook| API
```

The Next.js proxy is a frontend route guard, not a replacement for API
authorization. Backend routes independently apply JWT and role middleware where
declared.

## Repository map

```text
backend/
  prisma/                 Prisma schema, initial migration, and seed script
  src/
    app.ts                Express middleware and versioned route registration
    index.ts              Environment load, Cloudinary configuration, listener
    domains/<domain>/     Routes, controllers, services, schemas, and types
    middlewares/           JWT/role guards and upload middleware
    utils/                 API response/error, token, storage, and payment helpers
  tests/                   Backend schema tests
frontend/
  src/
    app/                   App Router pages and layouts
    components/            Shared feature and UI components
    hooks/                 Client-side feature/API hooks
    lib/api/               Domain-specific API clients
    lib/schemas/           Zod form/request schemas
    lib/types/             Client-side domain types
    providers/             Authentication and theme contexts
  public/                  Static assets
  tests/                   Frontend schema tests
docs/                      Architecture, API, and developer documentation
```

## Frontend modules

- **App Router pages** provide landing, account, learner, and instructor
  experiences. `(public)` and `(dashboard)` are filesystem route groups and do
  not appear in the URL.
- **AuthProvider** fetches the current user, performs register/login/logout
  through the API client, and routes users to `/learn` or `/studio` based on
  role.
- **`src/proxy.ts`** checks an `accessToken` cookie on protected prefixes,
  validates it by calling `/auth/me`, and redirects users when the role does
  not match the requested dashboard.
- **`src/lib/http.ts` and `src/lib/api/`** issue credentialed requests and
  retry a request after refreshing the access token on a `401`.
- **Hooks and components** implement feature-specific client state, forms,
  media selection, and Razorpay checkout UI.

## Backend modules and request lifecycle

Each backend domain follows the routes/controller/service organization:

1. `src/app.ts` applies CORS, cookie parsing, JSON and URL-encoded body parsing,
   then mounts routers below `/api/v1`.
2. A route optionally runs `verifyJWT`, `isInstructor`, or `isStudent`.
3. A controller parses applicable Zod DTOs, calls its service, and writes an
   `ApiResponse` on success.
4. A service performs domain operations using Prisma or an external provider.

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js
  participant R as Express route
  participant C as Controller
  participant S as Domain service
  participant P as Prisma
  participant D as PostgreSQL
  B->>N: Request protected page with accessToken cookie
  N->>R: GET /auth/me (cookie forwarded)
  R->>C: JWT middleware and controller
  C->>S: Load current profile
  S->>P: Find user
  P->>D: SQL query
  D-->>P: User record
  P-->>S: User
  S-->>C: Profile
  C-->>N: JSON response
  N-->>B: Render or role-based redirect
```

Domain directories are `auth`, `billing`, `course`, `enrollment`, `lesson`,
`order`, `progress`, `quiz`, and `user`. The corresponding frontend API clients
and hooks are grouped by the same features.

## Authentication and authorization

- Login and registration set HTTP-only `accessToken` and `refreshToken`
  cookies. Access tokens are signed for 15 minutes; refresh tokens for 7 days.
- The refresh token is stored on the user record and checked when a refresh is
  requested.
- `verifyJWT` accepts the access token from the cookie or a Bearer authorization
  header, verifies it, and reloads the user to attach their role to the
  request.
- `isInstructor` and `isStudent` guard routes based on that role.
- In production, auth cookies are configured `Secure`, `SameSite=None`, and
  with the hardcoded `.cohortorbit.zyverce.com` cookie domain. Development uses
  `SameSite=Lax`.
- CORS allows credentials and currently has a hardcoded allowlist in
  `backend/src/app.ts`.

These are the implemented boundaries, not a claim that every resource operation
checks ownership. Review each route/service before relying on per-resource
authorization.

## Data model

The Prisma datasource is PostgreSQL. The schema defines:

- **User** — role, credentials, profile, refresh token, and associations to
  courses, enrollments, orders, progress, quizzes, and billing address.
- **Course** — instructor-owned metadata, price, publication state, and
  relations to lessons, quizzes, orders, and enrollments.
- **Lesson** — ordered course content with optional video metadata.
- **Module** — ordered course section that groups lessons and quizzes.
- **Enrollment** — user/course association with active/completed status; the
  `(userId, courseId)` pair is unique.
- **UserProgress** — per-user lesson completion; the `(userId, lessonId)` pair
  is unique.
- **Quiz** and **QuizAttempt** — module-scoped questions and learner results,
  including an attempt count. Module-less quizzes and attempts remain
  supported for existing courses.
- **Cohort** — creator-led group with learner memberships, scheduled sessions,
  and an optional image URL.
- **Order** and **BillingAddress** — payment state and billing details. A user
  may have one billing-address row according to the unique `BillingAddress.userId`
  constraint.

```mermaid
erDiagram
  USER ||--o{ COURSE : teaches
  USER ||--o{ ENROLLMENT : has
  COURSE ||--o{ ENROLLMENT : includes
  COURSE ||--o{ LESSON : contains
  COURSE ||--o{ MODULE : organizes
  USER ||--o{ USER_PROGRESS : tracks
  LESSON ||--o{ USER_PROGRESS : receives
  COURSE ||--o{ QUIZ : defines
  MODULE ||--o{ QUIZ : groups
  USER ||--o{ QUIZ_ATTEMPT : submits
  COURSE ||--o{ QUIZ_ATTEMPT : records
  MODULE ||--o{ QUIZ_ATTEMPT : tracks
  USER ||--o{ ORDER : places
  COURSE ||--o{ ORDER : purchases
  USER ||--o| BILLING_ADDRESS : stores
  ORDER }o--o| BILLING_ADDRESS : references
  ORDER ||--o| ENROLLMENT : may_create
```

Schema and incremental migration files are under `backend/prisma/`.

Creator storefronts use `/creator/:creatorId`. Each profile query returns only
that creator's published courses; the path-based URL can be mapped to a
creator-specific host later without changing course ownership.

## External services and media

- **Cloudinary** is configured when the API starts. Upload endpoints accept
  avatar, course-thumbnail, or lesson-video fields and use Cloudinary-related
  helpers/storage.
- **Razorpay** creates payment orders. The API verifies payment signatures and
  accepts a raw-body webhook whose HMAC signature is checked against
  `RAZORPAY_WEBHOOK_SECRET`.

Provider credentials stay on the backend, except the Razorpay public key ID
exposed to the frontend as `NEXT_PUBLIC_RAZORPAY_KEY_ID`.

## Design choices and known limitations

- Backend and frontend are independently installable applications, allowing
  separate run/build workflows at the cost of maintaining two configurations.
- Domain-oriented API modules separate HTTP routes, controller logic, and
  persistence/provider operations.
- JWT cookies support browser sessions while Bearer tokens are also accepted
  by the backend middleware.
- There is no API version beyond `/api/v1`, no documented health endpoint, and
  no checked-in integration/E2E test suite.
- `GET /lessons/:courseId` and `GET /lessons/:lessonId` have identical route
  shapes; the first registered handler currently shadows the second.
- The backend order schema requires `billingAddressId`; the frontend schema
  treats that field as optional.
- Email verification fields exist in the schema, but a corresponding API and
  frontend workflow is not implemented.

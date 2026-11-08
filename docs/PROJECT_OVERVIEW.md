# Project overview

## Purpose

CohortOrbit is a learning-platform application organized around students,
instructors, and courses. The codebase combines a student-facing course
catalog and learning area with an instructor-facing course studio, backed by a
REST API and relational data model.

This document describes functionality visible in the repository; it does not
claim a hosted service, user count, production readiness, or roadmap.

## Implemented product areas

### Students

- Register and sign in as a student.
- Browse the course catalog and inspect course details.
- Purchase courses through the Razorpay checkout flow and view orders.
- Access enrolled courses, lesson pages, and quizzes.
- Track lesson completion and view progress.
- Manage profile, password, avatar, billing address, and purchase history
  through settings screens and API routes.

### Instructors

- Register and sign in as an instructor.
- Create, edit, publish, and delete courses.
- Add and edit lessons, upload course thumbnails and lesson videos.
- Create and manage course quiz questions.
- View course enrollment information.

## Engineering overview

The application separates UI, API, and persistence:

- Next.js App Router organizes public, student, and instructor routes.
- Feature APIs are organized by domain in both frontend clients and backend
  routers/services.
- Zod schemas validate supported request/form inputs.
- Express routes apply JWT and role guards before controller/service work.
- Prisma models the relational domain in PostgreSQL.
- Provider integrations keep payment verification and media storage work in
  the backend.

Useful repository docs:

- [Architecture](ARCHITECTURE.md)
- [API reference](API.md)
- [Development guide](DEVELOPMENT.md)
- [Contributor guide](../CONTRIBUTING.md)

## Current status and limitations

- The repository includes one initial Prisma migration and a seed script.
- Backend and frontend tests currently focus on schemas; they do not prove
  database, provider, or browser workflows.
- The lesson API has a colliding pair of parameterized GET routes.
- Backend order creation requires `billingAddressId` while the frontend
  validation schema treats it as optional.
- Email-verification fields are present in the data model without a
  corresponding verification workflow.
- The API has no checked-in generated OpenAPI document or health endpoint.
- There is no CI workflow, declared project roadmap, or license file in the
  repository.

These are observations about the checked-in code and documentation, not a
commitment to a future release plan.

# API reference

The API is served by the backend application. Routes are mounted below
`/api/v1`; for the default local backend the base URL is
`http://localhost:8000/api/v1`. There is no health-check route or generated
OpenAPI document at this time.

## Authentication

The backend accepts an access token from the `accessToken` cookie or an
`Authorization: Bearer <token>` header. Browser clients should include
credentials so the HTTP-only cookies are sent. Endpoints marked **Instructor**
or **Student** require the corresponding role in addition to authentication.
The webhook is not a user session endpoint; it validates a Razorpay HMAC
signature.

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create an account and set auth cookies. |
| `POST` | `/auth/login` | Public | Sign in and set auth cookies. |
| `POST` | `/auth/refresh` | Refresh cookie | Issue a new access cookie. |
| `POST` | `/auth/logout` | Authenticated | Revoke refresh token and clear cookies. |
| `GET` | `/auth/me` | Authenticated | Return the current user profile. |

Auth request bodies:

```json
{
  "fullName": "Example Learner",
  "email": "learner@example.test",
  "password": "replace-me",
  "role": "STUDENT"
}
```

Registration requires `fullName` (at least 2 characters), a valid email, and a
password of at least 6 characters. `role` may be `STUDENT` or `INSTRUCTOR` and
defaults to `STUDENT`. Login accepts `email` and `password` with the same
minimum password length. Schemas are in
`backend/src/domains/auth/auth.schema.ts`.

## Users and billing

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/users/me` | Authenticated | Read current profile. |
| `PUT` | `/users/profile` | Authenticated | Update profile. |
| `PUT` | `/users/me/password` | Authenticated | Change password. |
| `POST` | `/users/me/avatar` | Authenticated | Upload multipart field `avatar`. |
| `DELETE` | `/users/account/delete` | Authenticated | Delete current account. |
| `GET` | `/billing` | Authenticated | Read current user's billing address. |
| `POST` | `/billing` | Authenticated | Create a billing address. |
| `PUT` | `/billing/:id` | Authenticated | Update a billing address. |
| `DELETE` | `/billing/:id` | Authenticated | Delete a billing address. |

Billing fields are `name`, `email`, `phone`, `address`, `city`, `state`,
`country`, and `zip`. The controller validates both `POST` and `PUT` with
`createBillingSchema`, so an update currently requires the full set of fields;
the partial `updateBillingSchema` is not used by the controller. The routes
require authentication, but update and delete look up the billing record by ID
without checking that its `userId` matches the authenticated user.

Profile updates accept optional `fullName`, `email`, and `phone` fields; blank
strings are converted to omitted values. Password updates accept
`oldPassword` and `newPassword` (at least 6 characters and not equal). See
`backend/src/domains/user/user.schema.ts`.

## Courses and lessons

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/courses` | Public | List courses. |
| `GET` | `/courses/me` | Instructor | List current instructor's courses. |
| `GET` | `/courses/:courseId` | Authenticated | Get a course by ID. |
| `GET` | `/courses/slug/:slug` | Authenticated | Get a course by slug. |
| `POST` | `/courses` | Instructor | Create a course. |
| `PUT` | `/courses/:courseId` | Instructor | Update a course. |
| `DELETE` | `/courses/:courseId` | Instructor | Delete a course. |
| `PATCH` | `/courses/:courseId/publish` | Instructor | Set publication state. |
| `POST` | `/courses/:courseId/thumbnail` | Instructor | Upload multipart field `thumbnail`. |
| `GET` | `/lessons/:courseId` | Authenticated | List lessons for a course. |
| `GET` | `/lessons/:lessonId` | Authenticated | Intended single-lesson lookup; currently shadowed. |
| `POST` | `/lessons/:courseId` | Instructor | Create a lesson. |
| `POST` | `/lessons/:lessonId/video` | Instructor | Upload multipart field `video`. |
| `PUT` | `/lessons/:lessonId` | Instructor | Update a lesson. |
| `DELETE` | `/lessons/:lessonId` | Instructor | Delete a lesson. |

Course creation fields: `title` (6–120 characters), `slug` (3–150 lowercase
letters/digits/hyphens), optional `description` (10–2000 characters), optional
`thumbnailUrl`, and integer `price` (minimum 0, defaults to 0). Course
update uses the partial form of this schema.

Lesson creation uses `title`, optional `description`, and integer `order`
(minimum 1) in the declared schema, but the current controller only forwards
`title` and `order` to the service. The lesson create/update controllers do not
currently invoke that schema. Video upload is a separate multipart route.

Course publication accepts a JSON body with `isPublished` as a boolean in
practice; the controller reads that property directly.

**Known route collision:** the two lesson GET routes are both registered as
`/:parameter`. Express matches the first route, so the single-lesson handler is
currently unreachable through that route shape. This API reference documents
the intended endpoint but does not imply it works.

## Enrollment, progress, and quizzes

| Method | Path | Access | Description |
|---|---|---|---|
| `POST` | `/enrollments/:courseId` | Student | Toggle enrollment. |
| `GET` | `/enrollments/courses/me` | Student | List current student's courses. |
| `GET` | `/enrollments/courses/:courseId/students` | Instructor | List a course's enrolled students. |
| `GET` | `/enrollments/instructor/` | Instructor | Return instructor enrollment totals. |
| `POST` | `/progress/lessons/:lessonId/complete` | Student | Mark a lesson complete. |
| `GET` | `/progress/latest` | Student | Read latest progress. |
| `GET` | `/progress/course/:courseId` | Student | Read course progress. |
| `POST` | `/quiz` | Instructor | Create a quiz question. |
| `PUT` | `/quiz/:quizId` | Instructor | Update a quiz question. |
| `DELETE` | `/quiz/:quizId` | Instructor | Delete a quiz question. |
| `GET` | `/quiz/course/:courseId` | Authenticated | Read a course quiz. |
| `POST` | `/quiz/attempt` | Authenticated | Submit an attempt. |
| `GET` | `/quiz/result/:courseId` | Authenticated | Read an attempt result. |
| `GET` | `/quiz/can-attempt/:courseId` | Authenticated | Check attempt eligibility. |
| `DELETE` | `/quiz/reset/:courseId` | Authenticated | Reset a quiz result. |

Quiz creation accepts `courseId`, `question` (5–500 characters), `options`
(at least two strings), and a non-empty `answer`. The route enforces instructor
role when creating, updating, or deleting quiz questions. The attempt, result,
eligibility, and reset routes require authentication but do not add a separate
student-role guard in their route definitions.

Quiz-attempt body shape:

```json
{
  "courseId": "clh3x1k0c0000abc123def456",
  "answers": [
    { "questionId": "clh3x1k0c0000abc123def457", "answer": "Option A" }
  ]
}
```

The attempt controller reads these fields directly; there is no Zod schema
applied to this request. A successful attempt response contains `score`,
`passed`, `correct`, and `total`.

## Orders and payments

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/orders` | Authenticated | List current user's paid orders. |
| `GET` | `/orders/:id` | Authenticated | Read an order. |
| `POST` | `/orders` | Authenticated | Create a Razorpay order for a course. |
| `POST` | `/orders/verify` | Authenticated | Verify payment and create enrollment. |
| `PUT` | `/orders/:id` | Authenticated | Update an order. |
| `DELETE` | `/orders/:id` | Instructor | Delete an order. |
| `POST` | `/orders/webhook` | Razorpay signature | Process payment event webhook. |

Create-order body:

```json
{
  "courseId": "clh3x1k0c0000abc123def456",
  "billingAddressId": "clh3x1k0c0000abc123def457",
  "notes": "Optional note"
}
```

The backend schema requires both CUID-formatted IDs; `notes` is optional.
However, the frontend order schema currently marks `billingAddressId`
optional. This mismatch can make a frontend-created order request fail backend
validation when the address is omitted.

Payment verification body:

```json
{
  "razorpayOrderId": "order_example",
  "razorpayPaymentId": "pay_example",
  "razorpaySignature": "provider-signature"
}
```

The backend verifies the payment signature before marking the order paid and
upserting an enrollment. The webhook URL is
`https://<api-host>/api/v1/orders/webhook`; configure the same secret in
Razorpay and `RAZORPAY_WEBHOOK_SECRET`. The route receives the raw JSON body
and reads the `x-razorpay-signature` header. It responds with
`{ "received": true }` on success and a `400` JSON error on handler failure.

## Request and response conventions

JSON body parsing is enabled by Express for normal routes. Media upload
endpoints use `multipart/form-data` and the field names listed above.

Successful controller responses generally use:

```json
{
  "success": true,
  "statusCode": 200,
  "data": {},
  "message": "Success"
}
```

The exact `data` shape depends on the endpoint. `ApiError` defines
`success: false`, `statusCode`, `message`, and optional `data`; the Express app
does not currently register a custom global error middleware, so do not assume
all errors use one uniform JSON envelope.

## Calling the API locally

List available courses:

```sh
curl http://localhost:8000/api/v1/courses
```

Register with a cookie jar to retain the returned auth cookies:

```sh
curl -i -c cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Example Learner","email":"learner@example.test","password":"replace-me"}' \
  http://localhost:8000/api/v1/auth/register
```

No values in these examples are real credentials. See
[Development](DEVELOPMENT.md) for backend setup and environment configuration.

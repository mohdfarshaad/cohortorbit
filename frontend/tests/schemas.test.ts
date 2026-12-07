import { describe, expect, it } from "bun:test";
import { loginSchema, registerSchema } from "../src/lib/schemas/auth.schema";
import { createCourseSchema } from "../src/lib/schemas/course.schema";
import {
  createBillingSchema,
  createOrderSchema,
  verifyOrderSchema,
} from "../src/lib/schemas/order.schema";
import { createQuizSchema } from "../src/lib/schemas/quiz.schema";
import { changePasswordSchema, createProfileSchema } from "../src/lib/schemas/user.schema";
import { Role } from "../src/lib/types/user.types";

describe("authentication form schemas", () => {
  it("accepts valid login details and rejects invalid credentials", () => {
    expect(
      loginSchema.safeParse({
        email: "student@example.com",
        password: "secure-password",
      }).success,
    ).toBe(true);
    expect(
      loginSchema.safeParse({ email: "invalid", password: "123" }).success,
    ).toBe(false);
  });

  it("defaults new registrations to the student role", () => {
    const result = registerSchema.parse({
      fullName: "Taylor Learner",
      email: "student@example.com",
      password: "secure-password",
    });

    expect(result.role).toBe(Role.STUDENT);
  });
});

describe("course form schema", () => {
  const validCourse = {
    title: "TypeScript Basics",
    slug: "typescript-basics",
    description: "Learn the fundamentals of TypeScript.",
  };

  it("accepts valid course data and defaults price to zero", () => {
    expect(createCourseSchema.parse(validCourse).price).toBe(0);
  });

  it("rejects malformed slugs and negative prices", () => {
    expect(
      createCourseSchema.safeParse({
        ...validCourse,
        slug: "TypeScript_Basics",
      }).success,
    ).toBe(false);
    expect(
      createCourseSchema.safeParse({ ...validCourse, price: -1 }).success,
    ).toBe(false);
  });
});

describe("billing and payment form schemas", () => {
  it("accepts complete billing details", () => {
    expect(
      createBillingSchema.safeParse({
        name: "Taylor Learner",
        email: "student@example.com",
        phone: "1234567890",
        address: "123 Example Street",
        city: "Example City",
        state: "Example State",
        country: "Example Country",
        zip: "12345",
      }).success,
    ).toBe(true);
  });

  it("requires a course ID to create an order", () => {
    expect(
      createOrderSchema.safeParse({
        courseId: "clh3x1k0c0000abc123def456",
      }).success,
    ).toBe(true);
    expect(createOrderSchema.safeParse({ courseId: "bad-id" }).success).toBe(
      false,
    );
  });

  it("requires all Razorpay payment verification fields", () => {
    expect(
      verifyOrderSchema.safeParse({
        razorpayOrderId: "order_123",
        razorpayPaymentId: "pay_123",
        razorpaySignature: "signature",
      }).success,
    ).toBe(true);
    expect(
      verifyOrderSchema.safeParse({
        razorpayOrderId: "order_123",
        razorpayPaymentId: "pay_123",
      }).success,
    ).toBe(false);
  });
});

describe("quiz and account settings schemas", () => {
  it("requires at least two quiz options", () => {
    expect(
      createQuizSchema.safeParse({
        courseId: "clh3x1k0c0000abc123def456",
        question: "Which language runs in a browser?",
        options: ["JavaScript", "Python"],
        answer: "JavaScript",
      }).success,
    ).toBe(true);
    expect(
      createQuizSchema.safeParse({
        courseId: "clh3x1k0c0000abc123def456",
        question: "Which language runs in a browser?",
        options: ["JavaScript"],
        answer: "JavaScript",
      }).success,
    ).toBe(false);
  });

  it("requires a quiz answer to match one of its options", () => {
    expect(
      createQuizSchema.safeParse({
        courseId: "clh3x1k0c0000abc123def456",
        question: "Which language runs in a browser?",
        options: ["JavaScript", "Python"],
        answer: "Ruby",
      }).success,
    ).toBe(false);
  });

  it("treats blank optional profile values as omitted", () => {
    expect(createProfileSchema.parse({ fullName: "", phone: "" })).toEqual({
      fullName: undefined,
      phone: undefined,
      email: undefined,
    });
  });

  it("prevents reusing the current password", () => {
    expect(
      changePasswordSchema.safeParse({
        oldPassword: "same-password",
        newPassword: "same-password",
      }).success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        oldPassword: "old-password",
        newPassword: "new-password",
      }).success,
    ).toBe(true);
  });
});

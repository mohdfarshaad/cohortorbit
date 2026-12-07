import { describe, expect, it } from "bun:test";
import { loginSchema, registerSchema } from "../src/domains/auth/auth.schema.js";
import { createCourseSchema } from "../src/domains/course/course.schema.js";
import { createOrderSchema, verifyOrderSchema } from "../src/domains/order/order.schema.js";
import { createQuizSchema } from "../src/domains/quiz/quiz.schema.js";
import { Role } from "../src/domains/user/user.types.js";

describe("authentication schemas", () => {
  it("accepts valid login credentials", () => {
    expect(
      loginSchema.safeParse({ email: "student@example.com", password: "secret1" })
        .success,
    ).toBe(true);
  });

  it("rejects malformed email and short passwords", () => {
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "12345" })
        .success,
    ).toBe(false);
  });

  it("defaults registration to the student role", () => {
    const result = registerSchema.parse({
      fullName: "Taylor Learner",
      email: "student@example.com",
      password: "secret1",
    });

    expect(result.role).toBe(Role.STUDENT);
  });

  it("accepts instructor registration", () => {
    const result = registerSchema.safeParse({
      fullName: "Taylor Teacher",
      email: "teacher@example.com",
      password: "secret1",
      role: Role.INSTRUCTOR,
    });

    expect(result.success).toBe(true);
  });
});

describe("course schema", () => {
  it("defaults course price to zero", () => {
    const result = createCourseSchema.parse({
      title: "TypeScript Basics",
      slug: "typescript-basics",
    });

    expect(result.price).toBe(0);
  });

  it("rejects slugs that are not lowercase hyphenated text", () => {
    const result = createCourseSchema.safeParse({
      title: "TypeScript Basics",
      slug: "TypeScript_Basics",
    });

    expect(result.success).toBe(false);
  });

  it("rejects negative and fractional prices", () => {
    const course = {
      title: "TypeScript Basics",
      slug: "typescript-basics",
    };

    expect(createCourseSchema.safeParse({ ...course, price: -1 }).success).toBe(
      false,
    );
    expect(
      createCourseSchema.safeParse({ ...course, price: 1.5 }).success,
    ).toBe(false);
  });
});

describe("order schemas", () => {
  const courseId = "clh3x1k0c0000abc123def456";
  const billingAddressId = "clh3x1k0c0000abc123def457";

  it("accepts an order request with course and billing address IDs", () => {
    expect(
      createOrderSchema.safeParse({ courseId, billingAddressId }).success,
    ).toBe(true);
  });

  it("requires all payment verification fields", () => {
    expect(
      verifyOrderSchema.safeParse({
        razorpayOrderId: "order_123",
        razorpayPaymentId: "pay_123",
      }).success,
    ).toBe(false);
  });
});

describe("quiz schema", () => {
  it("requires at least two answer options", () => {
    expect(
      createQuizSchema.safeParse({
        courseId: "clh3x1k0c0000abc123def456",
        question: "Which language runs in a browser?",
        options: ["TypeScript"],
        answer: "TypeScript",
      }).success,
    ).toBe(false);
  });

  it("requires the correct answer to match an available option", () => {
    expect(
      createQuizSchema.safeParse({
        courseId: "clh3x1k0c0000abc123def456",
        question: "Which language runs in a browser?",
        options: ["JavaScript", "Python"],
        answer: "Ruby",
      }).success,
    ).toBe(false);
  });
});

import { Course } from "../course/course.types.js";
import { Enrollment } from "../enrollment/enrollment.types.js";
import { User } from "../user/user.types.js";

export enum PaymentStatus {
  FAILED = "FAILED",
  PAID = "PAID",
  PENDING = "PENDING",
}

export interface Order {
  id: string;
  userId: string;
  courseId: string;
  price: number;
  currency: string;
  status: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;

  billingName: string;
  billingEmail: string;
  billingPhone: string;
  billingAddress: string;
  billingCity: string;
  billingState: string;
  billingCountry: string;
  billingZip: string;

  paymentMethod?: string;
  paidAt?: Date;
  failureReason?: string;

  refunded?: boolean;
  refundId?: string;
  refundedAt?: Date;

  notes?: string;
  receipt?: string;

  createdAt: Date;
  updatedAt: Date;

  user?: User;
  course?: Course;
  enrollment?: Enrollment;
}

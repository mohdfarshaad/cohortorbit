import z from "zod";

export const PaymentStatusEnum = z.enum(["FAILED", "PAID", "PENDING"]);
export type PaymentStatus = z.infer<typeof PaymentStatusEnum>;

export const createOrderSchema = z.object({
  courseId: z.cuid(),
  billingAddressId: z.cuid(),
  notes: z.string().optional(),
});

export const checkoutCartSchema = z.object({
  billingAddressId: z.cuid(),
  notes: z.string().optional(),
});

export const updateOrderSchema = createOrderSchema.partial();

export const verifyOrderSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

export type CreateOrderDTO = z.infer<typeof createOrderSchema>;
export type UpdateOrderDTO = z.infer<typeof updateOrderSchema>;
export type VerifyOrderDTO = z.infer<typeof verifyOrderSchema>;
export type CheckoutCartDTO = z.infer<typeof checkoutCartSchema>;

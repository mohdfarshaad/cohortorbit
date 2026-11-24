import z from "zod";

export const PaymentStatusEnum = z.enum(["FAILED", "PAID", "PENDING"]);
export type PaymentStatus = z.infer<typeof PaymentStatusEnum>;

export const createBillingSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  country: z.string().min(2),
  zip: z.string().min(2),
});

export const updateBillingSchema = createBillingSchema.partial();

export const createOrderSchema = z.object({
  courseId: z.cuid(),
  billingAddressId: z.cuid().optional(),
  notes: z.string().optional(),
});

export const updateOrderSchema = createOrderSchema.partial();

export const verifyOrderSchema = z.object({
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

export const checkoutCartSchema = z.object({
  billingAddressId: z.cuid(),
  notes: z.string().optional(),
});

export type CreateOrderDTO = z.infer<typeof createOrderSchema>;
export type UpdateOrderDTO = z.infer<typeof updateOrderSchema>;
export type VerifyOrderDTO = z.infer<typeof verifyOrderSchema>;

export type CreateBillingDTO = z.infer<typeof createBillingSchema>;
export type UpdateBillingDTO = z.infer<typeof updateBillingSchema>;
export type CheckoutCartDTO = z.infer<typeof checkoutCartSchema>;

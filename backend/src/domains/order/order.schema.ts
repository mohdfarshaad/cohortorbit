import z from "zod";

export const PaymentStatusEnum = z.enum(["FAILED", "PAID", "PENDING"]);
export type PaymentStatus = z.infer<typeof PaymentStatusEnum>;



export const createOrderSchema = z.object({
  userId: z.cuid(),
  courseId: z.cuid(),
  billingAddressId: z.cuid(),
  price: z.number().int().min(0),
  currency: z.string().default("INR"),
  status: PaymentStatusEnum.default("PENDING"),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
  receipt: z.string().optional(),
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


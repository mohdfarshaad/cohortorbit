import z from "zod";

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

export type CreateBillingDTO = z.infer<typeof createBillingSchema>;
export type UpdateBillingDTO = z.infer<typeof updateBillingSchema>;

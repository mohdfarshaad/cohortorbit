import z from "zod";


export const createCourseSchema = z.object({
  title: z.string().min(6).max(120),
  slug: z
    .string()
    .min(3)
    .max(150)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase with hyphens"),
  description: z.string().min(10).max(2000).optional(),
  thumbnailUrl: z.url().optional(),
  price: z.number().int().min(0).default(0),
});

export const updateCourseSchema = createCourseSchema.partial();

export type CreateCourseDTO = z.infer<typeof createCourseSchema>;
export type UpdateCourseDTO = z.infer<typeof updateCourseSchema>;

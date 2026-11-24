import z from "zod";

export const createModuleSchema = z.object({
  courseId: z.string().min(1, "Course is required"),
  title: z.string().min(2).max(150),
  description: z.string().max(1000).optional(),
  order: z.number().int().min(1),
});

export const updateModuleSchema = createModuleSchema
  .omit({ courseId: true })
  .partial();

export type CreateModuleDTO = z.infer<typeof createModuleSchema>;
export type UpdateModuleDTO = z.infer<typeof updateModuleSchema>;

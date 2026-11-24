import z from "zod";

export const createCohortSchema = z
  .object({
    courseId: z.string().min(1, "Course is required"),
    name: z.string().min(2).max(150),
    description: z.string().max(2000).optional(),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
    message: "End date must be after the start date",
    path: ["endDate"],
  });

export const updateCohortSchema = z
  .object({
    name: z.string().min(2).max(150).optional(),
    description: z.string().max(2000).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.endDate ||
      new Date(data.endDate) > new Date(data.startDate),
    {
      message: "End date must be after the start date",
      path: ["endDate"],
    },
  );

export type CreateCohortDTO = z.infer<typeof createCohortSchema>;
export type UpdateCohortDTO = z.infer<typeof updateCohortSchema>;

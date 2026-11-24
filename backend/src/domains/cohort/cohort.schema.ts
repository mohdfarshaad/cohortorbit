import z from "zod";

export const createCohortSchema = z
  .object({
    courseId: z.string().min(1, "Course is required"),
    name: z.string().min(2).max(150),
    description: z.string().max(2000).optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "End date must be after the start date",
    path: ["endDate"],
  });

export const updateCohortSchema = z
  .object({
    name: z.string().min(2).max(150).optional(),
    description: z.string().max(2000).optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
  })
  .refine(
    (data) =>
      !data.startDate ||
      !data.endDate ||
      data.endDate.getTime() > data.startDate.getTime(),
    {
      message: "End date must be after the start date",
      path: ["endDate"],
    },
  );

export type CreateCohortDTO = z.infer<typeof createCohortSchema>;
export type UpdateCohortDTO = z.infer<typeof updateCohortSchema>;

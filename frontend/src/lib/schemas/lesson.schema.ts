import z from "zod";


const MAX_VIDEO_SIZE = 500 * 1024 * 1024;

export const createLessonSchema = z.object({
  title: z.string().min(6),
  description: z.string().min(6).optional(),
  order: z.number().int().min(1),

  file: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_VIDEO_SIZE, {
      message: "Video size must be less than 500MB",
    })
    .refine((file) => file.type.startsWith("video/"), {
      message: "File must be a valid video",
    })
    .optional(),
});

export const updateLessonSchema = z.object({
  title: z.string().min(6).optional(),
  description: z.string().min(6).optional(),
  order: z.number().int().min(1).optional(),

  file: z
    .instanceof(File)
    .optional()
    .refine((file) => !file || file.type.startsWith("video/"), {
      message: "File must be a valid video",
    }),
});

export const createStudentSchema = z.object({
  fullName: z.string().min(6).max(20),
  email: z.email(),
});

export type CreateLessonDTO = z.infer<typeof createLessonSchema>;
export type UpdateLessonDTO = z.infer<typeof updateLessonSchema>;

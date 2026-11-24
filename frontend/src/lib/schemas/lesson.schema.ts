import z from "zod";

const MAX_VIDEO_SIZE = 500 * 1024 * 1024;

export const lessonTypeSchema = z.enum([
  "VIDEO",
  "TEXT",
  "PDF",
  "FILE",
  "YOUTUBE",
  "TWITCH",
  "ARTICLE",
  "RESOURCE",
]);

export const createLessonSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(6).optional(),
  type: lessonTypeSchema.optional(),
  content: z.string().min(1).optional(),
  videoUrl: z.string().url().optional().nullable(),
  resourceUrl: z.string().url().optional().nullable(),
  resourceName: z.string().max(255).optional().nullable(),
  duration: z.string().max(50).optional().nullable(),
  moduleId: z.string().optional().nullable(),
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

export const updateLessonSchema = createLessonSchema.partial();

export type CreateLessonDTO = z.infer<typeof createLessonSchema>;
export type UpdateLessonDTO = z.infer<typeof updateLessonSchema>;
export type LessonType = z.infer<typeof lessonTypeSchema>;

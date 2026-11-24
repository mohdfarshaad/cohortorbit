import z from "zod";

const MAX_VIDEO_SIZE = 500 * 1024 * 1024;
const MAX_RESOURCE_SIZE = 50 * 1024 * 1024;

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
  videoUrl: z.url().optional().nullable(),
  resourceUrl: z.url().optional().nullable(),
  resourceName: z.string().max(255).optional().nullable(),
  duration: z.string().max(50).optional().nullable(),
  moduleId: z.string().optional().nullable(),
  order: z.number().int().min(1),
});

export const updateLessonSchema = createLessonSchema.partial();

export const createStudentSchema = z.object({
  fullName: z.string().min(6).max(20),
  email: z.email(),
});

export type CreateLessonDTO = z.infer<typeof createLessonSchema>;
export type UpdateLessonDTO = z.infer<typeof updateLessonSchema>;
export type LessonType = z.infer<typeof lessonTypeSchema>;

export { MAX_VIDEO_SIZE, MAX_RESOURCE_SIZE };

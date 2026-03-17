import { z } from "zod";

export const createQuizSchema = z.object({
  courseId: z.cuid(),
  question: z.string().min(5).max(500),
  options: z.array(z.string()).min(2),
  answer: z.string().min(1),
});

export const updateQuizSchema = createQuizSchema.partial();

export type CreateQuizDTO = z.infer<typeof createQuizSchema>;
export type UpdateQuizDTO = z.infer<typeof updateQuizSchema>;

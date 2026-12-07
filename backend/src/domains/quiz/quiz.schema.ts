import { z } from "zod";

const quizQuestionSchema = z.object({
  courseId: z.cuid(),
  moduleId: z.cuid().nullable().optional(),
  question: z.string().min(5).max(500),
  options: z.array(z.string()).min(2),
  answer: z.string().min(1),
});

export const createQuizSchema = quizQuestionSchema.refine(
  (quiz) => quiz.options.includes(quiz.answer),
  {
  message: "Correct answer must match one of the quiz options",
  path: ["answer"],
  },
);

export const updateQuizSchema = quizQuestionSchema
  .omit({ courseId: true })
  .partial();

export const submitQuizAttemptSchema = z.object({
  courseId: z.cuid(),
  moduleId: z.cuid().optional(),
  answers: z.array(
    z.object({
      questionId: z.cuid(),
      answer: z.string(),
    }),
  ),
});

export type CreateQuizDTO = z.infer<typeof createQuizSchema>;
export type UpdateQuizDTO = z.infer<typeof updateQuizSchema>;

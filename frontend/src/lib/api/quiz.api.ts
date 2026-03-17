import { ApiResponse, http } from "../http";
import { CreateQuizDTO, UpdateQuizDTO } from "../schemas/quiz.schema";
import { Quiz, QuizAttempt } from "../types/quiz.types";

export const QuizAPI = {
  getQuizByCourse: (courseId: string) =>
    http<ApiResponse<Quiz[]>>(`/quiz/course/${courseId}`, {
      method: "GET",
    }),
  createQuiz: (data: CreateQuizDTO) =>
    http<ApiResponse<Quiz>>(`/quiz`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateQuiz: (courseId: string, data: UpdateQuizDTO) =>
    http<ApiResponse<Quiz>>(`/quiz/${courseId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteQuiz: (courseId: string) =>
    http<ApiResponse<Quiz>>(`/quiz/${courseId}`, {
      method: "DELETE",
    }),

  submitQuizAttempt: (data: {
    courseId: string;
    answers: { questionId: string; answer: string }[];
  }) =>
    http<ApiResponse<QuizAttempt>>(`/quiz/attempt`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getQuizResult: (courseId: string) =>
    http<ApiResponse<QuizAttempt>>(`/quiz/result/${courseId}`, {
      method: "GET",
    }),

  resetQuiz: (courseId: string) =>
    http<ApiResponse<boolean>>(`/quiz/reset/${courseId}`, {
      method: "DELETE",
    }),

  canAttemptQuiz: (courseId: string) =>
    http<ApiResponse<{ canAttempt: boolean }>>(
      `/quiz/can-attempt/${courseId}`,
      {
        method: "GET",
      },
    ),
};

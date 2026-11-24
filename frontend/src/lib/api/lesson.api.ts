import { ApiResponse, http } from "../http";
import { CreateLessonDTO, UpdateLessonDTO } from "../schemas/lesson.schema";
import { Lesson } from "../types/lesson.types";

export const LessonAPI = {
  getLessonsByCourse: (courseId: string) =>
    http<ApiResponse<Lesson[]>>(`/lessons/${courseId}/`, {
      method: "GET",
    }),

  getLessonById: (lessonId: string) =>
    http<ApiResponse<Lesson>>(`/lessons/item/${lessonId}`, {
      method: "GET",
    }),

  createLesson: (courseId: string, data: CreateLessonDTO) =>
    http<ApiResponse<Lesson>>(`/lessons/${courseId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateLesson: (lessonId: string, data: UpdateLessonDTO) =>
    http<ApiResponse<Lesson>>(`/lessons/${lessonId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteLesson: (lessonId: string) =>
    http<ApiResponse<void>>(`/lessons/${lessonId}`, {
      method: "DELETE",
    }),

  uploadLessonVideo: (lessonId: string, formData: FormData) =>
    http<ApiResponse<Lesson>>(`/lessons/${lessonId}/video`, {
      method: "POST",
      body: formData,
    }),

  uploadLessonResource: (lessonId: string, formData: FormData) =>
    http<ApiResponse<Lesson>>(`/lessons/${lessonId}/resource`, {
      method: "POST",
      body: formData,
    }),
};

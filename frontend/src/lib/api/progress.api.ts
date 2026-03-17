import { ApiResponse, http } from "../http";
import { CourseProgress, UserProgress } from "../types/progress.types";

export const ProgressAPI = {
  markLessonComplete: (lessonId: string) =>
    http<ApiResponse<UserProgress>>(`/progress/lessons/${lessonId}/complete`, {
      method: "POST",
    }),

  getLatestProgress: () =>
    http<ApiResponse<{ userId: string; courseId: string }>>(
      `/progress/latest`,
      {
        method: "GET",
      },
    ),

  getCourseProgress: (courseId: string) =>
    http<ApiResponse<CourseProgress>>(`/progress/course/${courseId}`, {
      method: "GET",
    }),
};

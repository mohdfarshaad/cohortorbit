import { ApiResponse, http } from "../http";
import {
  CourseProgress,
  CourseProgressOverview,
  UserProgress,
} from "../types/progress.types";

export const ProgressAPI = {
  markLessonComplete: (lessonId: string) =>
    http<ApiResponse<UserProgress>>(`/progress/lessons/${lessonId}/complete`, {
      method: "POST",
    }),

  getLatestProgress: () =>
    http<ApiResponse<{ userId: string; courseId: string } | null>>(
      `/progress/latest`,
      {
        method: "GET",
      },
    ),

  getProgressOverview: () =>
    http<ApiResponse<CourseProgressOverview[]>>(`/progress/overview`, {
      method: "GET",
    }),

  getCourseProgress: (courseId: string) =>
    http<ApiResponse<CourseProgress>>(`/progress/course/${courseId}`, {
      method: "GET",
    }),
};

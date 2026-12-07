import { ApiResponse, http } from "../http";
import { CreateCourseDTO, UpdateCourseDTO } from "../schemas/course.schema";
import { Course } from "../types/course.types";

export const CourseAPI = {
  getAllCourses: () =>
    http<ApiResponse<Course[]>>("/courses", { method: "GET" }),

  getCourseById: (courseId: string) =>
    http<ApiResponse<Course>>(`/courses/${courseId}`, { method: "GET" }),
  getCourseBySlug: (slug: string) =>
    http<ApiResponse<Course>>(`/courses/slug/${slug}`, { method: "GET" }),
  getInstructorCourseBySlug: (slug: string) =>
    http<ApiResponse<Course>>(`/courses/instructor/slug/${slug}`, {
      method: "GET",
    }),

  getInstructorCourses: () =>
    http<ApiResponse<Course[]>>(`/courses/me`, { method: "GET" }),

  createCourse: (data: CreateCourseDTO) =>
    http<ApiResponse<Course>>("/courses", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateCourse: (courseId: string, data: UpdateCourseDTO) =>
    http<ApiResponse<Course>>(`/courses/${courseId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteCourse: (courseId: string) =>
    http<ApiResponse<void>>(`/courses/${courseId}`, {
      method: "DELETE",
    }),

  publishCourse: (courseId: string, isPublished: boolean) =>
    http<ApiResponse<Course>>(`/courses/${courseId}/publish`, {
      method: "PATCH",
      body: JSON.stringify({ isPublished }),
    }),

  uploadThumbnail: (courseId: string, formData: FormData) =>
    http<ApiResponse<string>>(`/courses/${courseId}/thumbnail`, {
      method: "POST",
      body: formData,
    }),
};

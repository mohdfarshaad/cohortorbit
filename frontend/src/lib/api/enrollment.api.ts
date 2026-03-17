import { ApiResponse, http } from "../http";
import { Course } from "../types/course.types";
import { Enrollment } from "../types/enrollment.types";

export const EnrollmentAPI = {
  enroll: (courseId: string) =>
    http<ApiResponse<Enrollment>>(`/enrollments/${courseId}`, {
      method: "POST",
    }),

  getStudentCourses: () =>
    http<ApiResponse<Course[]>>(`/enrollments/courses/me`, {
      method: "GET",
    }),

  getCourseStudents: (courseId: string) =>
    http<ApiResponse<Enrollment[]>>(
      `/enrollments/courses/${courseId}/students`,
      {
        method: "GET",
      },
    ),

  getInstructorEnrollments: () =>
    http<ApiResponse<Enrollment[]>>(`/enrollments/instructor`, {
      method: "GET",
    }),
};

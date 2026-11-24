import { ApiResponse, http } from "../http";
import { CreateReviewDTO, UpdateReviewDTO } from "../schemas/review.schema";
import { CourseReviewsResponse, Review } from "../types/review.types";

export const ReviewAPI = {
  getCourseReviews: (courseId: string) =>
    http<ApiResponse<CourseReviewsResponse>>(`/reviews/course/${courseId}`, {
      method: "GET",
    }),
  getInstructorReviews: () =>
    http<ApiResponse<Review[]>>("/reviews/instructor", { method: "GET" }),
  createReview: (courseId: string, data: CreateReviewDTO) =>
    http<ApiResponse<Review>>(`/reviews/${courseId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateReview: (reviewId: string, data: UpdateReviewDTO) =>
    http<ApiResponse<Review>>(`/reviews/${reviewId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteReview: (reviewId: string) =>
    http<ApiResponse<void>>(`/reviews/${reviewId}`, { method: "DELETE" }),
};

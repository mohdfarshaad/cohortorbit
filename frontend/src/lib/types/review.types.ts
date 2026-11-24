import type { Course } from "./course.types";
import type { User } from "./user.types";

export interface Review {
  id: string;
  userId: string;
  courseId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, "id" | "fullName" | "avatarUrl">;
  course?: Pick<Course, "id" | "title" | "slug">;
}

export interface CourseReviewsResponse {
  reviews: Review[];
  averageRating: number;
  reviewCount: number;
}

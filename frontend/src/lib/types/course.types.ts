import { Enrollment } from "./enrollment.types.js";
import { Lesson } from "./lesson.types.js";
import { Module } from "./module.types.js";
import { User } from "./user.types.js";

export interface Course {
  id: string;
  title: string;
  slug: string;
  description?: string;
  thumbnailUrl?: string;
  price: number;
  instructorId: string;
  isPublished: boolean;
  featured?: boolean;
  createdAt: string;
  averageRating?: number;
  reviewCount?: number;
  enrollmentCount?: number;
  lessonCount?: number;
  _count?: { quizzes: number };

  // relations
  lesson?: Lesson;
  lessons?: Lesson[];
  modules?: Module[];
  enrollment?: Enrollment;
  enrollments?: Enrollment[];
  instructor?: User;
}

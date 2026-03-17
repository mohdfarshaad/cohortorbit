import { Enrollment } from "./enrollment.types.js";
import { Lesson } from "./lesson.types.js";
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
  createdAt: string;

  // relations
  lesson?: Lesson;
  enrollment?: Enrollment;
  enrollments?: Enrollment[];
  instructor?: User;
}

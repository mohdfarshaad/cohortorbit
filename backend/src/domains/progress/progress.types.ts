import { Lesson } from "../lesson/lesson.types.js";
import { User } from "../user/user.types.js";

export interface UserProgress {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  completedAt: Date;

  user?: User;
  lesson?: Lesson;
}

export type CourseProgress = {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  percentage: number;
  currentLessonId: string | null;
};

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
  totalAssessments: number;
  completedAssessments: number;
  totalUnits: number;
  completedUnits: number;
  moduleProgress: {
    moduleId: string;
    title: string;
    totalLessons: number;
    completedLessons: number;
    hasQuiz: boolean;
    quizPassed: boolean;
    completed: boolean;
  }[];
  percentage: number;
  currentLessonId: string | null;
};

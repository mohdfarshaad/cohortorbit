import { Course } from "./course.types.js";
import { Lesson } from "./lesson.types.js";
import { User } from "./user.types.js";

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
  completedLessonIds?: string[];
  percentage: number;
  currentLessonId: string | null;
};

export type CourseProgressStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export type CourseProgressOverview = CourseProgress & {
  completedLessonIds: string[];
  course: Pick<
    Course,
    "id" | "title" | "slug" | "thumbnailUrl" | "price" | "instructor"
  >;
  lastActivityAt: string;
  enrolledAt: string;
  status: CourseProgressStatus;
};

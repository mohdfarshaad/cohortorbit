import { Course } from "./course.types";
import { User } from "./user.types";

export interface Quiz {
  id: string;
  courseId: string;
  moduleId?: string | null;
  question: string;
  options: string[];
  answer: string;
  createdAt: Date;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  courseId: string;
  moduleId?: string | null;
  score: number;
  passed: boolean;
  attemptCount: number;
  createdAt: Date;

  user: User;
  course: Course;
}

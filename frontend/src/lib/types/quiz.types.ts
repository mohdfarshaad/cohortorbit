import { Course } from "./course.types";
import { User } from "./user.types";

export interface Quiz {
  id: string;
  courseId: string;
  question: string;
  options: string[];
  answer: string;
  createdAt: Date;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  courseId: string;
  score: number;
  passed: boolean;
  createdAt: Date;

  user: User;
  course: Course;
}

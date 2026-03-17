import { User } from "../user/user.types.js";
import { Course } from "../course/course.types.js";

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
  courseId: String;
  score: number;
  passed: boolean;
  createdAt: Date;

  user: User;
  course: Course;
}

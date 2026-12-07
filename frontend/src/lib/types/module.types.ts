import { Lesson } from "./lesson.types";

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  order: number;
  lessons?: Lesson[];
  _count?: { quizzes: number };
  createdAt?: string;
  updatedAt?: string;
}

import { Lesson } from "./lesson.types";

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  order: number;
  lessons?: Lesson[];
  createdAt?: string;
  updatedAt?: string;
}

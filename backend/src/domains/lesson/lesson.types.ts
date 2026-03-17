import { UserProgress } from "../progress/progress.types.js";

export interface Lesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  courseId: string;
  order: number;

  progress: UserProgress;
}

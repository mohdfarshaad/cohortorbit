import { Module } from "./module.types.js";
import { UserProgress } from "./progress.types.js";

export type LessonType =
  | "VIDEO"
  | "TEXT"
  | "PDF"
  | "FILE"
  | "YOUTUBE"
  | "TWITCH"
  | "ARTICLE"
  | "RESOURCE";

export interface Lesson {
  id: string;
  title: string;
  description?: string | null;
  type?: LessonType;
  content?: string | null;
  videoUrl?: string | null;
  resourceUrl?: string | null;
  resourceName?: string | null;
  duration?: string | null;
  courseId: string;
  moduleId?: string | null;
  module?: Module;
  order: number;
  progress?: UserProgress;
}

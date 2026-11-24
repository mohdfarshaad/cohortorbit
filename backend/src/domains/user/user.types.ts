import { Course } from "../course/course.types.js";
import { Enrollment } from "../enrollment/enrollment.types.js";

export enum Role {
  ADMIN = "ADMIN",
  INSTRUCTOR = "INSTRUCTOR",
  STUDENT = "STUDENT",
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  avatarUrl?: string;
  bio?: string;
  websiteUrl?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  youtubeUrl?: string;
  createdAt: Date;

  courses?: Course[];
  enrollments?: Enrollment[];
}

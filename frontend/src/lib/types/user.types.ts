import { Course } from "./course.types";
import { Enrollment } from "./enrollment.types";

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
  createdAt: Date;

  bio?: string;
  websiteUrl?: string;
  twitterUrl?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  youtubeUrl?: string;

  emailVerified?: boolean;
  emailVerifyToken?: string;
  emailVerifyExpiry?: Date;

  courses?: Course[];
  enrollments?: Enrollment[];
}

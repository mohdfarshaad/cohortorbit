import { Course } from "../course/course.types.js";
import { Enrollment } from "../enrollment/enrollment.types.js";

export enum Role {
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

  courses?: Course[];
  enrollments?: Enrollment[];
}

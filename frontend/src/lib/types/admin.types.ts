import { Enrollment } from "./enrollment.types";
import { Role } from "./user.types";

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  avatarUrl?: string | null;
  createdAt: string;
  _count: { createdCourses: number; enrollments: number };
}

export interface AdminAnalytics {
  userCount: number;
  studentCount: number;
  creatorCount: number;
  courseCount: number;
  publishedCourseCount: number;
  enrollmentCount: number;
  upcomingSessionCount: number;
  revenue: number;
  paidOrderCount: number;
  recentEnrollments: Enrollment[];
}

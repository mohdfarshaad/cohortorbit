import type { Course } from "./course.types";
import type { LiveSession, LiveSessionPlatform } from "./liveSession.types";
import type { User } from "./user.types";

export interface CohortCourseSummary
  extends Pick<Course, "id" | "title" | "slug" | "thumbnailUrl"> {
  price?: number;
  description?: string | null;
  instructor?: Pick<User, "id" | "fullName" | "avatarUrl">;
  _count?: { lessons: number; enrollments: number };
}

export interface CohortMember {
  id: string;
  cohortId: string;
  userId: string;
  joinedAt: string;
  user: Pick<User, "id" | "fullName" | "avatarUrl"> & { email?: string };
}

export interface CohortPreviewSession {
  id: string;
  title: string;
  platform: LiveSessionPlatform;
  startsAt: string;
  endsAt?: string | null;
}

export interface Cohort {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  courseId: string;
  instructorId: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  updatedAt: string;
  course: CohortCourseSummary;
  instructor: Pick<User, "id" | "fullName" | "avatarUrl">;
  members?: CohortMember[];
  liveSessions?: LiveSession[] | CohortPreviewSession[];
  _count: { members: number; liveSessions?: number };
}

export interface CohortMembership {
  id: string;
  cohortId: string;
  userId: string;
  joinedAt: string;
  cohort: Cohort;
}

export type CohortProduct = Cohort;

export interface CohortProductStats {
  seatsRemaining: number;
  durationWeeks: number;
  isUpcoming: boolean;
  isActive: boolean;
  isFinished: boolean;
}

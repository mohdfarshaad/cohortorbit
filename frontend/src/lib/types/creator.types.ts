import { Course } from "./course.types";
import { LiveSession } from "./liveSession.types";

export interface CreatorSummary {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  websiteUrl?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  youtubeUrl?: string | null;
  createdAt: string;
  courses: Course[];
  courseCount: number;
  studentCount: number;
  averageRating: number;
  reviewCount: number;
  hostedSessions: LiveSession[];
}

export interface CreatorCohort {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  startDate: string;
  endDate: string;
  course: { id: string; title: string; slug: string };
  _count: { members: number };
}

export interface CreatorProfile extends CreatorSummary {
  createdCohorts: CreatorCohort[];
}

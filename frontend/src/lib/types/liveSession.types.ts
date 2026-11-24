import { User } from "./user.types";

export type LiveSessionPlatform = "YOUTUBE_LIVE" | "TWITCH" | "GOOGLE_MEET";

export interface LiveSession {
  id: string;
  title: string;
  description?: string | null;
  platform: LiveSessionPlatform;
  joinUrl: string;
  startsAt: string;
  endsAt?: string | null;
  courseId?: string | null;
  cohortId?: string | null;
  instructorId: string;
  createdAt: string;
  updatedAt: string;
  course?: { id: string; title: string; slug: string } | null;
  cohort?: { id: string; name: string } | null;
  instructor?: Pick<User, "id" | "fullName" | "avatarUrl">;
}

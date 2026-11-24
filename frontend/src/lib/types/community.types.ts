import { Role } from "./user.types";

export interface CommunityAuthor {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  role?: Role;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: CommunityAuthor;
}

export interface CommunityPost {
  id: string;
  courseId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  author: CommunityAuthor;
  comments: CommunityComment[];
  likedByMe: boolean;
  likeCount: number;
  commentCount: number;
  course?: { id: string; title: string; slug: string };
}

import { ApiResponse, http } from "../http";
import {
  CreateCommentDTO,
  CreatePostDTO,
} from "../schemas/community.schema";
import {
  CommunityComment,
  CommunityPost,
} from "../types/community.types";

export const CommunityAPI = {
  getFeed: () =>
    http<ApiResponse<CommunityPost[]>>("/community/feed", { method: "GET" }),
  getCoursePosts: (courseId: string) =>
    http<ApiResponse<CommunityPost[]>>(`/community/course/${courseId}`, {
      method: "GET",
    }),
  createPost: (courseId: string, data: CreatePostDTO) =>
    http<ApiResponse<CommunityPost>>(`/community/course/${courseId}`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  deletePost: (postId: string) =>
    http<ApiResponse<void>>(`/community/posts/${postId}`, { method: "DELETE" }),
  toggleLike: (postId: string) =>
    http<ApiResponse<{ liked: boolean; likeCount: number }>>(
      `/community/posts/${postId}/like`,
      { method: "POST" },
    ),
  addComment: (postId: string, data: CreateCommentDTO) =>
    http<ApiResponse<CommunityComment>>(
      `/community/posts/${postId}/comments`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    ),
  deleteComment: (commentId: string) =>
    http<ApiResponse<void>>(`/community/comments/${commentId}`, {
      method: "DELETE",
    }),
};

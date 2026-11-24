import { ApiResponse, http } from "../http";
import { AdminAnalytics, AdminUser } from "../types/admin.types";
import { Role } from "../types/user.types";

export const AdminAPI = {
  getAnalytics: () =>
    http<ApiResponse<AdminAnalytics>>("/admin/analytics", { method: "GET" }),
  getUsers: (params?: { search?: string; role?: string }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.role) query.set("role", params.role);

    return http<ApiResponse<AdminUser[]>>(
      `/admin/users${query.size ? `?${query.toString()}` : ""}`,
      { method: "GET" },
    );
  },
  updateUserStatus: (userId: string, isActive: boolean) =>
    http<ApiResponse<AdminUser>>(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),
  updateUserRole: (userId: string, role: Role) =>
    http<ApiResponse<AdminUser>>(`/admin/users/${userId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  deletePost: (postId: string) =>
    http<ApiResponse<void>>(`/admin/posts/${postId}`, { method: "DELETE" }),
  deleteComment: (commentId: string) =>
    http<ApiResponse<void>>(`/admin/comments/${commentId}`, {
      method: "DELETE",
    }),
};

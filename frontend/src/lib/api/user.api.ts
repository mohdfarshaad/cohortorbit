import { ApiResponse, http } from "../http";
import {
  ChangePasswordDTO,
  UpdateCreatorProfileDTO,
  UpdateProfileDTO,
} from "../schemas/user.schema";
import { CreatorProfile, CreatorSummary } from "../types/creator.types";
import { User } from "../types/user.types";

export const UserAPI = {
  getCreators: (search?: string) =>
    http<ApiResponse<CreatorSummary[]>>(
      `/users/creators${search ? `?search=${encodeURIComponent(search)}` : ""}`,
      { method: "GET" },
    ),
  getCreatorProfile: (creatorId: string) =>
    http<ApiResponse<CreatorProfile>>(`/users/creators/${creatorId}`, {
      method: "GET",
    }),
  updateCreatorProfile: (dto: UpdateCreatorProfileDTO) =>
    http<ApiResponse<User>>(`/users/creator-profile`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),
  getProfile: () =>
    http<ApiResponse<User>>(`/users/me`, {
      method: "GET",
    }),
  updateProfile: (dto: UpdateProfileDTO) =>
    http<ApiResponse<boolean>>(`/users/profile`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),
  changePassword: (dto: ChangePasswordDTO) =>
    http<ApiResponse<boolean>>(`/users/me/password`, {
      method: "PUT",
      body: JSON.stringify(dto),
    }),
  uploadAvatar: (formData: FormData) =>
    http<ApiResponse<string>>(`/users/me/avatar`, {
      method: "POST",
      body: formData,
    }),

  deleteAccount: () =>
    http<ApiResponse<boolean>>(`/users/account/delete`, {
      method: "DELETE",
    }),
};

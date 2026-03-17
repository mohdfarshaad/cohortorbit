import { ApiResponse, http } from "../http";
import { ChangePasswordDTO, UpdateProfileDTO } from "../schemas/user.schema";
import { User } from "../types/user.types";

export const UserAPI = {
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

import { ApiResponse, http } from "../http";
import {
  ForgotPasswordDTO,
  LoginDTO,
  RegisterDTO,
  ResetPasswordDTO,
} from "../schemas/auth.schema";
import { User } from "../types/user.types";

export const AuthAPI = {
  forgotPassword: (data: ForgotPasswordDTO) =>
    http<ApiResponse<{ message: string; resetToken?: string }>>(
      "/auth/forgot-password",
      {
        method: "POST",
        body: JSON.stringify(data),
        authFailure: "ignore",
      },
    ),
  resetPassword: (data: ResetPasswordDTO) =>
    http<ApiResponse<object>>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
      authFailure: "ignore",
    }),
  register: (data: RegisterDTO): Promise<ApiResponse<User>> =>
    http("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
      authFailure: "ignore",
    }),
  login: (data: LoginDTO): Promise<ApiResponse<User>> =>
    http("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
      authFailure: "ignore",
    }),
  refresh: () => http("/auth/refresh"),
  me: (): Promise<ApiResponse<User>> =>
    http("/auth/me", { authFailure: "ignore" }),
  logout: () => http("/auth/logout", { method: "POST" }),
};

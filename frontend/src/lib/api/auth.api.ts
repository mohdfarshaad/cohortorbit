import { ApiResponse, http } from "../http";
import { LoginDTO, RegisterDTO } from "../schemas/auth.schema";
import { User } from "../types/user.types";

export const AuthAPI = {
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

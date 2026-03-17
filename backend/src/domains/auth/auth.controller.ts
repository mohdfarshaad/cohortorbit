import type { Request, Response, NextFunction } from "express";

import AuthService from "./auth.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { verifyAccessToken } from "../../utils/token.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

class AuthController {
  constructor(private readonly authService: AuthService) {}

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const loginDTO = loginSchema.parse(req.body);

      if (!loginDTO.email || !loginDTO.password) {
        return next(ApiError.badRequest("Email & Password is required"));
      }

      const { user, accessToken, refreshToken } =
        await this.authService.login(loginDTO);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const userData = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };

      return res.json(new ApiResponse(200, userData, "Login Successful"));
    } catch (error) {
      next(error);
    }
  };

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const registerDTO = registerSchema.parse(req.body);

      if (
        !registerDTO.fullName ||
        !registerDTO.email ||
        !registerDTO.password
      ) {
        return next(ApiError.badRequest("All fields are required"));
      }

      const { user, accessToken, refreshToken } =
        await this.authService.register(registerDTO);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const userData = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };

      return res.json(new ApiResponse(200, userData, "Register Successful"));
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (refreshToken) {
        const token = req.cookies.accessToken;
        if (token) {
          const payload = verifyAccessToken(token);
          if (payload?.id) {
            await this.authService.logout(payload.id);
          }
        }
      }

      res.clearCookie("accessToken");
      res.clearCookie("refreshToken");

      return res.json(new ApiResponse(200, {}, "Logged out successfully"));
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.cookies?.accessToken;

      if (!token) {
        return next(ApiError.unauthorized("No token found"));
      }

      const payload = verifyAccessToken(token);

      if (!payload?.id) {
        return next(ApiError.unauthorized("Invalid token"));
      }

      const user = await this.authService.getProfile(payload.id);

      return res.json(
        new ApiResponse(200, user, "User retrieved successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      const { accessToken } = await this.authService.refresh(refreshToken);

      res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 15 * 60 * 1000,
      });

      return res.json(
        new ApiResponse(200, {}, "Access token refreshed successfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default AuthController;

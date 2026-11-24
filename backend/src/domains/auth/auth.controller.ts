import type { Request, Response, NextFunction, CookieOptions } from "express";

import AuthService from "./auth.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "./auth.schema.js";

const isProd = process.env.NODE_ENV === "production";

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "lax",
  path: "/",
  domain: isProd ? ".cohortorbit.zyverce.com" : undefined,
};

const cookieOptions = {
  ...baseCookieOptions,
  maxAge: 15 * 60 * 1000,
};

const refreshCookieOptions = {
  ...baseCookieOptions,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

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

      res.cookie("accessToken", accessToken, cookieOptions);
      res.cookie("refreshToken", refreshToken, refreshCookieOptions);

      const userData = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };

      return res.json(
        new ApiResponse(
          200,
          { user: userData, accessToken, refreshToken },
          "Login Successful",
        ),
      );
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

      res.cookie("accessToken", accessToken, cookieOptions);
      res.cookie("refreshToken", refreshToken, refreshCookieOptions);

      const userData = {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      };

      return res.json(
        new ApiResponse(
          200,
          { user: userData, accessToken, refreshToken },
          "Register Successful",
        ),
      );
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.authService.logout(req.user?.id!);

      res.clearCookie("accessToken", cookieOptions);
      res.clearCookie("refreshToken", refreshCookieOptions);

      return res.json(new ApiResponse(200, {}, "Logged out successfully"));
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.getProfile(req.user?.id!);

      return res.json(
        new ApiResponse(200, user, "User retrieved successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = forgotPasswordSchema.parse(req.body);
      const data = await this.authService.forgotPassword(dto);

      return res.json(new ApiResponse(200, data, data.message));
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = resetPasswordSchema.parse(req.body);
      await this.authService.resetPassword(dto);

      return res.json(
        new ApiResponse(200, {}, "Password reset successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.refreshToken ?? req.body?.refreshToken;

      const { accessToken } = await this.authService.refresh(refreshToken);

      res.cookie("accessToken", accessToken, cookieOptions);

      return res.json(
        new ApiResponse(
          200,
          { accessToken },
          "Access token refreshed successfully",
        ),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default AuthController;

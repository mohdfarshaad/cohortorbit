import UserService from "./user.service.js";
import { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import { changePasswordSchema, updateProfileSchema } from "./user.schema.js";

class UserController {
  constructor(private readonly service: UserService) {}

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const data = await this.service.getMyProfile(userId!);
      return res.json(
        new ApiResponse(200, data, "User profile fetched successful"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const dto = updateProfileSchema.parse(req.body);
      const data = await this.service.updateProfile(userId!, dto);
      return res.json(
        new ApiResponse(200, data, "User profile update successful"),
      );
    } catch (error) {
      next(error);
    }
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const dto = changePasswordSchema.parse(req.body);
      const data = await this.service.changePassword(userId!, dto);
      return res.json(
        new ApiResponse(200, data, "User profile fetched successful"),
      );
    } catch (error) {
      next(error);
    }
  };

  uploadAvatar = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const files = req.files as {
        avatar?: Express.Multer.File[];
      };

      if (!files?.avatar?.[0]) {
        throw ApiError.badRequest("Avatar file is required");
      }

      const url = await this.service.uploadAvatar(
        userId!,
        files.avatar[0].path,
      );
      return res.json(
        new ApiResponse(200, url, "User Avatar update successful"),
      );
    } catch (error) {
      next(error);
    }
  };

  deleteAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const data = await this.service.deleteAccount(userId!);
      return res.json(
        new ApiResponse(200, data, "User profile Deletion successful"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default UserController;

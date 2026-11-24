import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  updateUserRoleSchema,
  updateUserStatusSchema,
  userRoleSchema,
} from "./admin.schema.js";
import AdminService from "./admin.service.js";

class AdminController {
  constructor(private readonly service: AdminService) {}

  getAnalytics = async (_: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getAnalytics();
      return res.json(
        new ApiResponse(200, data, "Analytics fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const search =
        typeof req.query.search === "string" ? req.query.search.trim() : "";
      const roleResult = userRoleSchema.safeParse(req.query.role);
      const role = roleResult.success ? roleResult.data : undefined;
      const data = await this.service.getUsers(search || undefined, role);
      return res.json(
        new ApiResponse(200, data, "Users fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateUserStatus = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const dto = updateUserStatusSchema.parse(req.body);
      const data = await this.service.updateUserStatus(
        String(req.params.userId),
        dto.isActive,
      );
      return res.json(
        new ApiResponse(200, data, "User status updated successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateUserRole = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateUserRoleSchema.parse(req.body);
      const data = await this.service.updateUserRole(
        String(req.params.userId),
        dto,
      );
      return res.json(
        new ApiResponse(200, data, "User role updated successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deletePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deletePost(String(req.params.postId));
      return res.json(new ApiResponse(200, {}, "Post removed"));
    } catch (error) {
      next(error);
    }
  };

  deleteComment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deleteComment(String(req.params.commentId));
      return res.json(new ApiResponse(200, {}, "Comment removed"));
    } catch (error) {
      next(error);
    }
  };
}

export default AdminController;

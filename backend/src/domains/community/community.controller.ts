import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  createCommentSchema,
  createPostSchema,
} from "./community.schema.js";
import CommunityService from "./community.service.js";

class CommunityController {
  constructor(private readonly service: CommunityService) {}

  getFeed = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getFeed(
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(
        new ApiResponse(200, data, "Community feed fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getCoursePosts = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getCoursePosts(
        String(req.params.courseId),
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(
        new ApiResponse(200, data, "Community posts fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createPost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createPostSchema.parse(req.body);
      const data = await this.service.createPost(
        String(req.params.courseId),
        req.user?.id!,
        req.user?.role!,
        dto,
      );
      return res.json(
        new ApiResponse(201, data, "Post created successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deletePost = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deletePost(
        String(req.params.postId),
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(new ApiResponse(200, {}, "Post deleted successfully"));
    } catch (error) {
      next(error);
    }
  };

  toggleLike = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.toggleLike(
        String(req.params.postId),
        req.user?.id!,
      );
      return res.json(new ApiResponse(200, data, "Post like updated"));
    } catch (error) {
      next(error);
    }
  };

  addComment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createCommentSchema.parse(req.body);
      const data = await this.service.addComment(
        String(req.params.postId),
        req.user?.id!,
        dto,
      );
      return res.json(
        new ApiResponse(201, data, "Comment added successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deleteComment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await this.service.deleteComment(
        String(req.params.commentId),
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(
        new ApiResponse(200, {}, "Comment deleted successfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default CommunityController;

import type { NextFunction, Request, Response } from "express";
import ReviewService from "./review.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { createReviewSchema, updateReviewSchema } from "./review.schema.js";

class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  getCourseReviews = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.reviewService.getCourseReviews(
        String(req.params.courseId),
      );
      res.json(new ApiResponse(200, data, "Reviews fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  getInstructorReviews = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.reviewService.getInstructorReviews(req.user?.id!);
      res.json(
        new ApiResponse(200, data, "Instructor reviews fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createReviewSchema.parse(req.body);
      const review = await this.reviewService.createReview(
        req.user?.id!,
        String(req.params.courseId),
        dto,
      );
      res.json(new ApiResponse(200, review, "Review saved successfully"));
    } catch (error) {
      next(error);
    }
  };

  updateReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateReviewSchema.parse(req.body);
      const review = await this.reviewService.updateReview(
        req.user?.id!,
        String(req.params.reviewId),
        dto,
      );
      res.json(new ApiResponse(200, review, "Review updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  deleteReview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.reviewService.deleteReview(
        req.user?.id!,
        String(req.params.reviewId),
      );
      res.json(new ApiResponse(200, {}, "Review deleted"));
    } catch (error) {
      next(error);
    }
  };
}

export default ReviewController;

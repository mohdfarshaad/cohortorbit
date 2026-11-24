import type { Response, NextFunction, Request } from "express";
import ProgressService from "./progress.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  markComplete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lessonId = String(req.params.lessonId);
      const studentId = req.user?.id!;
      await this.progressService.markComplete(studentId, lessonId);
      res.json(new ApiResponse(200, {}, "Lesson completed"));
    } catch (error) {
      next(error);
    }
  };

  getLatestProgress = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      const data = await this.progressService.getLatestProgress(userId!);
      res.json(
        new ApiResponse(200, data, "Latest Progress fetched successful"),
      );
    } catch (error) {
      next(error);
    }
  };

  getCourseProgress = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const courseId = String(req.params.courseId);
      const studentId = req.user?.id!;
      const data = await this.progressService.getCourseProgress(
        studentId,
        courseId,
      );
      res.json(new ApiResponse(200, data, "Progress fetched successful"));
    } catch (error) {
      next(error);
    }
  };

  getProgressOverview = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const studentId = req.user?.id!;
      const data = await this.progressService.getProgressOverview(studentId);
      res.json(
        new ApiResponse(200, data, "Progress overview fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default ProgressController;

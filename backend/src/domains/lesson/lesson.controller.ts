import type { Request, Response, NextFunction } from "express";
import LessonService from "./lesson.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";


class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  getLessonsByCourse = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const courseId = String(req.params.courseId);
      const lessons = await this.lessonService.getLessonsByCourse(courseId);
      res.json(
        new ApiResponse(200, lessons, "Instructor lessons fetched successfull"),
      );
    } catch (error) {
      next(error);
    }
  };

  getLessonById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lessonId = String(req.params.lessonId);
      const lesson = await this.lessonService.getLessonById(lessonId);
      res.json(
        new ApiResponse(200, lesson, "Lesson fetched by id successfuly"),
      );
    } catch (error) {
      next(error);
    }
  };

  createLesson = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, order } = req.body;
      const courseId = String(req.params.courseId);
      const lesson = await this.lessonService.createLesson(
        courseId,
        title,
        order,
      );
      res.json(new ApiResponse(200, lesson, "Lesson Created successfully"));
    } catch (error) {
      next(error);
    }
  };

  static async uploadLessonVideo(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const lessonId = String(req.params.lessonId);

      const files = req.files as {
        video?: Express.Multer.File[];
      };

      if (!files?.video?.[0]) {
        throw ApiError.badRequest("Video file is required");
      }

      const result = await LessonService.uploadLessonVideo(
        lessonId,
        files.video[0].path,
      );

      return res.json(
        new ApiResponse(200, result, "Lesson video uploaded successfully"),
      );
    } catch (error) {
      next(error);
    }
  }

  updateLesson = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, order } = req.body;
      const lessonId = String(req.params.lessonId);
      await this.lessonService.updateLesson(lessonId, title, order);
      res.json(new ApiResponse(200, {}, "Lesson updated successfull"));
    } catch (error) {
      next(error);
    }
  };

  deleteLesson = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lessonId = String(req.params.lessonId);
      await this.lessonService.deleteLesson(lessonId);
      res.json(new ApiResponse(200, {}, "Lesson is deleted"));
    } catch (error) {
      next(error);
    }
  };
}

export default LessonController;

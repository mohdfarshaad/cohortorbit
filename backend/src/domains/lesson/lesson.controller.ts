import type { Request, Response, NextFunction } from "express";
import LessonService from "./lesson.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import { createLessonSchema, updateLessonSchema } from "./lesson.schema.js";

class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  getLessonsByCourse = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const courseId = String(req.params.courseId);
      const lessons = await this.lessonService.getLessonsByCourse(
        courseId,
        req.user!.id,
        req.user!.role,
      );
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
      const lesson = await this.lessonService.getLessonById(
        lessonId,
        req.user!.id,
        req.user!.role,
      );
      res.json(
        new ApiResponse(200, lesson, "Lesson fetched by id successfuly"),
      );
    } catch (error) {
      next(error);
    }
  };

  createLesson = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createLessonSchema.parse({
        ...req.body,
        order: Number(req.body.order),
      });
      const courseId = String(req.params.courseId);
      const lesson = await this.lessonService.createLesson(
        req.user!.id,
        courseId,
        dto,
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
        req.user!.id,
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

  static async uploadLessonResource(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const lessonId = String(req.params.lessonId);

      const files = req.files as {
        resource?: Express.Multer.File[];
        file?: Express.Multer.File[];
      };

      const uploaded = files?.resource?.[0] ?? files?.file?.[0];
      if (!uploaded) {
        throw ApiError.badRequest("Resource file is required");
      }

      const result = await LessonService.uploadLessonResource(
        req.user!.id,
        lessonId,
        uploaded.path,
        uploaded.originalname,
      );

      return res.json(
        new ApiResponse(200, result, "Lesson material uploaded successfully"),
      );
    } catch (error) {
      next(error);
    }
  }

  updateLesson = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateLessonSchema.parse({
        ...req.body,
        order:
          req.body.order === undefined ? undefined : Number(req.body.order),
      });
      const lessonId = String(req.params.lessonId);
      const lesson = await this.lessonService.updateLesson(
        req.user!.id,
        lessonId,
        dto,
      );
      res.json(new ApiResponse(200, lesson, "Lesson updated successfull"));
    } catch (error) {
      next(error);
    }
  };

  deleteLesson = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const lessonId = String(req.params.lessonId);
      await this.lessonService.deleteLesson(req.user!.id, lessonId);
      res.json(new ApiResponse(200, {}, "Lesson is deleted"));
    } catch (error) {
      next(error);
    }
  };
}

export default LessonController;

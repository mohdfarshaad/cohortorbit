import type { Request, Response, NextFunction } from "express";


import CourseService from "./course.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import { createCourseSchema, updateCourseSchema } from "./course.schema.js";

class CourseController {
  constructor(private readonly courseService: CourseService) {}

  getCourseBySlug = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const slug = String(req.params.slug);

      const course = await this.courseService.getCourseBySlug(
        slug,
        req.user?.id,
      );

      res.json(new ApiResponse(200, course));
    } catch (error) {
      next(error);
    }
  };

  getInstructorCourses = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.courseService.getInstructorCourses(req.user?.id!);

      res.json(
        new ApiResponse(200, data, "Instructor courses fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getInstructorCourseBySlug = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const course = await this.courseService.getInstructorCourseBySlug(
        req.user!.id,
        String(req.params.slug),
      );
      res.json(new ApiResponse(200, course, "Instructor course fetched"));
    } catch (error) {
      next(error);
    }
  };

  getInstructorCourseById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.courseService.getInstructorCourseById(
        req.user?.id!,
        String(req.params.courseId),
      );
      res.json(
        new ApiResponse(200, data, "Instructor course fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createCourse = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createCourseSchema.parse(req.body);
      const course = await this.courseService.createCourse(req.user?.id!, dto);
      return res.json(
        new ApiResponse(201, course, "Course created successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  async uploadCourseThumbnail(req: Request, res: Response, next: NextFunction) {
    try {
      const courseId = String(req.params.courseId);

      const files = req.files as {
        thumbnail?: Express.Multer.File[];
      };

      if (!files?.thumbnail?.[0]) {
        throw ApiError.badRequest("Thumbnail file is required");
      }

      const url = await CourseService.uploadCourseThumbnail(
        req.user!.id,
        courseId,
        files.thumbnail[0].path,
      );

      return res.json(
        new ApiResponse(200, url, "Course thumbnail uploaded successfully"),
      );
    } catch (error) {
      next(error);
    }
  }

  updateCourse = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateCourseSchema.parse(req.body);
      const courseId = String(req.params.courseId);
      const data = await this.courseService.updateCourse(
        req.user!.id,
        courseId,
        dto,
      );
      res.json(new ApiResponse(200, data, "Course updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  deleteCourse = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.courseId);
      await this.courseService.deleteCourse(req.user!.id, courseId);
      res.json(new ApiResponse(200, {}, "Course deleted successfully"));
    } catch (error) {
      next(error);
    }
  };

  publishCourse = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.courseId);
      const isPublished = req.body.isPublished;
      const course = await this.courseService.publishCourse(
        req.user!.id,
        courseId,
        isPublished,
      );
      res.json(new ApiResponse(200, course, "Course publication updated"));
    } catch (error) {
      next(error);
    }
  };

  getAllCourses = async (_: Request, res: Response, next: NextFunction) => {
    try {
      const courses = await this.courseService.getAllCourses();
      res.json(new ApiResponse(200, courses, "Courses fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  getCourseById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const course = await this.courseService.getCourseById(
        String(req.params.courseId),
        req.user!.id,
        req.user!.role,
      );
      res.json(new ApiResponse(200, course, "Course fetched successfully"));
    } catch (error) {
      next(error);
    }
  };
}

export default CourseController;

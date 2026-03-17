import type { Request, Response, NextFunction } from "express";
import EnrollmentService from "./enrollment.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";


class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  getEnrollmentStatus = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const courseId = String(req.params.courseId);
      const userId = req.user?.id;

      const data = await this.enrollmentService.getEnrollmentStatus(
        courseId,
        userId!,
      );
      res.json(
        new ApiResponse(200, data, "Enrollment status fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  toggleEnrollment = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const courseId = String(req.params.courseId);
      const userId = req.user?.id;

      const result = await this.enrollmentService.toggleEnrollment(
        courseId,
        userId!,
      );

      const message = result.removed
        ? "Enrollment removed successfully"
        : "Student enrolled successfully";

      res.json(new ApiResponse(200, {}, message));
    } catch (error) {
      next(error);
    }
  };

  getTotalEnrollments = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id;
      const data = await this.enrollmentService.getTotalEnrollments(userId!);

      return res.json(
        new ApiResponse(
          200,
          data,
          "Total enrolled students fetch successfully",
        ),
      );
    } catch (error) {
      next(error);
    }
  };

  getEnrolledStudents = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const courseId = String(req.params.courseId);
      const data = await this.enrollmentService.getEnrolledStudents(courseId);

      res.json(
        new ApiResponse(200, data, "Enrolled students fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getStudentCourses = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const studentId = req.user?.id;
      const courses = await this.enrollmentService.getStudentEnrolledCourses(
        studentId!,
      );

      res.json(
        new ApiResponse(200, courses, "My enrollement fetched sucessfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default EnrollmentController;

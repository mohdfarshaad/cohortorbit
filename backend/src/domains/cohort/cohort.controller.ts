import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { ApiError } from "../../utils/ApiError.js";
import { createCohortSchema, updateCohortSchema } from "./cohort.schema.js";
import CohortService from "./cohort.service.js";

class CohortController {
  constructor(private readonly service: CohortService) {}

  getDiscoverCohorts = async (
    _: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getDiscoverCohorts();
      return res.json(
        new ApiResponse(200, data, "Cohorts fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getCohortPreview = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getCohortPreview(
        String(req.params.cohortId),
      );
      return res.json(
        new ApiResponse(200, data, "Cohort preview fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createCohort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createCohortSchema.parse(req.body);
      const data = await this.service.createCohort(req.user?.id!, dto);
      return res.json(
        new ApiResponse(201, data, "Cohort created successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getCourseCohorts = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getCourseCohorts(
        String(req.params.courseId),
      );
      return res.json(
        new ApiResponse(200, data, "Cohorts fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getCohortById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getCohortById(
        String(req.params.cohortId),
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(
        new ApiResponse(200, data, "Cohort fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getMyCohorts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getMyCohorts(req.user?.id!);
      return res.json(
        new ApiResponse(200, data, "Your cohorts fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getInstructorCohorts = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getInstructorCohorts(req.user?.id!);
      return res.json(
        new ApiResponse(200, data, "Cohorts fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateCohort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateCohortSchema.parse(req.body);
      const data = await this.service.updateCohort(
        req.user?.id!,
        String(req.params.cohortId),
        dto,
      );
      return res.json(
        new ApiResponse(200, data, "Cohort updated successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  uploadCohortImage = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const files = req.files as { image?: Express.Multer.File[] };
      if (!files?.image?.[0]) {
        throw ApiError.badRequest("Cohort image file is required");
      }
      if (!files.image[0].mimetype.startsWith("image/")) {
        throw ApiError.badRequest("Cohort image must be an image file");
      }

      const cohort = await this.service.uploadCohortImage(
        req.user!.id,
        String(req.params.cohortId),
        files.image[0].path,
      );
      return res.json(
        new ApiResponse(200, cohort, "Cohort image uploaded successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deleteCohort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deleteCohort(
        req.user?.id!,
        String(req.params.cohortId),
      );
      return res.json(
        new ApiResponse(200, {}, "Cohort deleted successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  joinCohort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.joinCohort(
        String(req.params.cohortId),
        req.user?.id!,
      );
      return res.json(
        new ApiResponse(200, data, "Joined cohort successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  leaveCohort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.leaveCohort(
        String(req.params.cohortId),
        req.user?.id!,
      );
      return res.json(
        new ApiResponse(200, {}, "Left cohort successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  removeMember = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.removeMember(
        req.user?.id!,
        String(req.params.cohortId),
        String(req.params.userId),
      );
      return res.json(
        new ApiResponse(200, {}, "Cohort member removed"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default CohortController;

import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  createLiveSessionSchema,
  updateLiveSessionSchema,
} from "./liveSession.schema.js";
import LiveSessionService from "./liveSession.service.js";

class LiveSessionController {
  constructor(private readonly service: LiveSessionService) {}

  createSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createLiveSessionSchema.parse(req.body);
      const data = await this.service.createSession(req.user?.id!, dto);
      return res.json(
        new ApiResponse(201, data, "Live session scheduled successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getUpcomingForUser = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getUpcomingForUser(
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(
        new ApiResponse(200, data, "Upcoming sessions fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getInstructorSessions = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getInstructorSessions(req.user?.id!);
      return res.json(
        new ApiResponse(200, data, "Live sessions fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getSessionsByCourse = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getSessionsByCourse(
        String(req.params.courseId),
      );
      return res.json(
        new ApiResponse(200, data, "Live sessions fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getSessionsByCohort = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getSessionsByCohort(
        String(req.params.cohortId),
      );
      return res.json(
        new ApiResponse(200, data, "Live sessions fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  getSessionById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = await this.service.getSessionById(
        String(req.params.sessionId),
        req.user?.id!,
        req.user?.role!,
      );
      return res.json(
        new ApiResponse(200, data, "Live session fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateLiveSessionSchema.parse(req.body);
      const data = await this.service.updateSession(
        req.user?.id!,
        String(req.params.sessionId),
        dto,
      );
      return res.json(
        new ApiResponse(200, data, "Live session updated successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deleteSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deleteSession(
        req.user?.id!,
        String(req.params.sessionId),
      );
      return res.json(
        new ApiResponse(200, {}, "Live session deleted successfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default LiveSessionController;

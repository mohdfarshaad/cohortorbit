import type { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { createModuleSchema, updateModuleSchema } from "./module.schema.js";
import ModuleService from "./module.service.js";

class ModuleController {
  constructor(private readonly service: ModuleService) {}

  getModulesByCourse = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await this.service.getModulesByCourse(
        String(req.params.courseId),
      );
      return res.json(
        new ApiResponse(200, data, "Modules fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createModule = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createModuleSchema.parse(req.body);
      const data = await this.service.createModule(req.user?.id!, dto);
      return res.json(
        new ApiResponse(201, data, "Module created successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateModule = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateModuleSchema.parse(req.body);
      const data = await this.service.updateModule(
        req.user?.id!,
        String(req.params.moduleId),
        dto,
      );
      return res.json(
        new ApiResponse(200, data, "Module updated successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deleteModule = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.service.deleteModule(
        req.user?.id!,
        String(req.params.moduleId),
      );
      return res.json(
        new ApiResponse(200, {}, "Module deleted successfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default ModuleController;

import BillingService from "./billing.service.js";
import { NextFunction, Request, Response } from "express";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { createBillingSchema } from "./billing.schema.js";

class BillingController {
  constructor(private readonly service: BillingService) {}
  getBillingAddress = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const order = await this.service.getBillingAddress(req.user?.id!);
      res.json(
        new ApiResponse(200, order, "Billing Address fetched successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createBillingAddress = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const dto = createBillingSchema.parse(req.body);
    try {
      const order = await this.service.createBillingAddress(req.user?.id!, dto);
      res.json(
        new ApiResponse(200, order, "Billing Address added successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  updateBillingAddress = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    const dto = createBillingSchema.parse(req.body);
    try {
      const order = await this.service.updateBillingAddress(
        String(req.params.id),
        dto,
      );
      res.json(
        new ApiResponse(200, order, "Billing Address updated successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  deleteBillingAddress = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const order = await this.service.deleteBillingAddress(
        String(req.params.id),
      );
      res.json(
        new ApiResponse(200, order, "Billing Address deleted successfully"),
      );
    } catch (error) {
      next(error);
    }
  };
}

export default BillingController;

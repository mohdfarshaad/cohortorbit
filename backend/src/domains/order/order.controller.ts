import type { NextFunction, Request, Response } from "express";

import OrderService from "./order.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  checkoutCartSchema,
  createOrderSchema,
  verifyOrderSchema,
} from "./order.schema.js";

class OrderController {
  constructor(private readonly orderService: OrderService) {}

  getAllOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const orders = await this.orderService.getAllOrders(String(userId));
      res.json(new ApiResponse(200, orders, "Orders fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  getUserOrders = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id!;
      const orders = await this.orderService.getUserOrders(userId);
      res.json(new ApiResponse(200, orders, "Orders fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  getOrderById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const order = await this.orderService.getOrder(String(req.params.id));
      res.json(new ApiResponse(200, order, "Order fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  checkoutCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id!;
      const dto = checkoutCartSchema.parse(req.body);
      const result = await this.orderService.checkoutCart(userId, dto);
      res.json(
        new ApiResponse(200, result, "Bag checkout created successfully"),
      );
    } catch (error) {
      next(error);
    }
  };

  createRazorpayOrder = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user?.id!;
      const dto = createOrderSchema.parse(req.body);
      const result = await this.orderService.createOrder(userId, dto);
      res.json(new ApiResponse(200, result, "Order created successfully"));
    } catch (error) {
      next(error);
    }
  };

  verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = verifyOrderSchema.parse(req.body);
      const order = await this.orderService.verifyPayment(dto);
      res.json(new ApiResponse(200, order, "Payment verified successfully"));
    } catch (error) {
      next(error);
    }
  };

  webhook = async (req: Request, res: Response) => {
    try {
      const signature = req.headers["x-razorpay-signature"] as string;
      await this.orderService.handleWebhook(req.body, signature);
      res.status(200).json({ received: true });
    } catch (error) {
      res.status(400).json({
        error:
          error instanceof Error
            ? error.message
            : "Razorpay Webhook Verification Failed",
      });
    }
  };

  updateOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const order = await this.orderService.updateOrder(
        String(req.params.id),
        req.body,
      );
      res.json(new ApiResponse(200, order, "Order updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  deleteOrder = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.orderService.deleteOrder(String(req.params.id));
      res.json(new ApiResponse(200, null, "Order deleted successfully"));
    } catch (error) {
      next(error);
    }
  };
}

export default OrderController;

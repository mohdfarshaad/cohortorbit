import type { NextFunction, Request, Response } from "express";
import CartService from "./cart.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

class CartController {
  constructor(private readonly cartService: CartService) {}

  getCart = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cart = await this.cartService.getCart(req.user?.id!);
      res.json(new ApiResponse(200, cart, "Bag fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  addItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cart = await this.cartService.addItem(
        req.user?.id!,
        String(req.params.courseId),
      );
      res.json(new ApiResponse(200, cart, "Course added to bag"));
    } catch (error) {
      next(error);
    }
  };

  removeItem = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cart = await this.cartService.removeItem(
        req.user?.id!,
        String(req.params.courseId),
      );
      res.json(new ApiResponse(200, cart, "Course removed from bag"));
    } catch (error) {
      next(error);
    }
  };

  clear = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const cart = await this.cartService.clear(req.user?.id!);
      res.json(new ApiResponse(200, cart, "Bag cleared"));
    } catch (error) {
      next(error);
    }
  };
}

export default CartController;

import type { NextFunction, Request, Response } from "express";
import WishlistService from "./wishlist.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";

class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  getWishlist = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const items = await this.wishlistService.getWishlist(req.user?.id!);
      res.json(new ApiResponse(200, items, "Wishlist fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  toggle = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.wishlistService.toggle(
        req.user?.id!,
        String(req.params.courseId),
      );
      res.json(
        new ApiResponse(
          200,
          result,
          result.saved ? "Course saved to wishlist" : "Course removed from wishlist",
        ),
      );
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const items = await this.wishlistService.remove(
        req.user?.id!,
        String(req.params.courseId),
      );
      res.json(new ApiResponse(200, items, "Course removed from wishlist"));
    } catch (error) {
      next(error);
    }
  };
}

export default WishlistController;

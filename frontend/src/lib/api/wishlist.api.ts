import { ApiResponse, http } from "../http";
import { WishlistItem, WishlistToggleResponse } from "../types/cart.types";

export const WishlistAPI = {
  getWishlist: () =>
    http<ApiResponse<WishlistItem[]>>("/wishlist", { method: "GET" }),
  toggle: (courseId: string) =>
    http<ApiResponse<WishlistToggleResponse>>(`/wishlist/${courseId}`, {
      method: "POST",
    }),
  remove: (courseId: string) =>
    http<ApiResponse<WishlistItem[]>>(`/wishlist/${courseId}`, {
      method: "DELETE",
    }),
};

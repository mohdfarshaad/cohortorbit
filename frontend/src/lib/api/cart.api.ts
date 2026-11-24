import { ApiResponse, http } from "../http";
import { Cart } from "../types/cart.types";

export const CartAPI = {
  getCart: () => http<ApiResponse<Cart>>("/cart", { method: "GET" }),
  addItem: (courseId: string) =>
    http<ApiResponse<Cart>>(`/cart/${courseId}`, { method: "POST" }),
  removeItem: (courseId: string) =>
    http<ApiResponse<Cart>>(`/cart/${courseId}`, { method: "DELETE" }),
  clear: () => http<ApiResponse<Cart>>("/cart", { method: "DELETE" }),
};

import { ApiResponse, http } from "../http";
import {
  CheckoutCartDTO,
  CreateOrderDTO,
  UpdateOrderDTO,
  VerifyOrderDTO,
} from "../schemas/order.schema";
import { CartCheckoutResponse } from "../types/cart.types";
import { Order } from "../types/order.types";

export interface CreateOrderResponse {
  order: Order;
  razorpayOrder: {
    id: string;
    amount: number;
    currency: string;
  };
}

export const OrderAPI = {
  getOrderById: (orderId: string) =>
    http<ApiResponse<Order>>(`/orders/${orderId}/`, { method: "GET" }),

  getUserOrders: () =>
    http<ApiResponse<Order[]>>(`/orders/purchases`, { method: "GET" }),

  getAllOrders: () => http<ApiResponse<Order[]>>(`/orders`, { method: "GET" }),

  CreateOrder: (data: CreateOrderDTO) =>
    http<ApiResponse<CreateOrderResponse>>(`/orders`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  checkoutCart: (data: CheckoutCartDTO) =>
    http<ApiResponse<CartCheckoutResponse>>(`/orders/checkout-cart`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  VerifyOrder: (data: VerifyOrderDTO) =>
    http<ApiResponse<true>>(`/orders/verify`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  UpdateOrder: (orderId: string, data: UpdateOrderDTO) =>
    http<ApiResponse<Order>>(`/orders/${orderId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  DeleteOrder: (orderId: string) =>
    http<ApiResponse<boolean>>(`/orders/${orderId}`, { method: "DELETE" }),
};

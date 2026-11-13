import { ApiResponse, http } from "../http";
import {
  CreateOrderDTO,
  UpdateOrderDTO,
  VerifyOrderDTO,
} from "../schemas/order.schema";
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

  getUserOrders: () => http<ApiResponse<Order[]>>(`/orders`, { method: "GET" }),

  getAllOrders: () => http<ApiResponse<Order[]>>(`/`, { method: "GET" }),

  CreateOrder: (data: CreateOrderDTO) =>
    http<ApiResponse<CreateOrderResponse>>(`/orders`, {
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

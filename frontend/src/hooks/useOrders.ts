"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import type { ApiResponse } from "@/lib/http";
import { CreateOrderResponse, OrderAPI } from "@/lib/api/order.api";
import { CartCheckoutResponse } from "@/lib/types/cart.types";
import { Order } from "@/lib/types/order.types";
import {
  CheckoutCartDTO,
  CreateOrderDTO,
  UpdateOrderDTO,
  VerifyOrderDTO,
} from "@/lib/schemas/order.schema";

function useOrder() {
  const { run, loading, error } = useRequest();

  const [orders, setOrders] = useState<Order[]>([]);
  const [order, setOrder] = useState<Order | null>(null);

  const getAllOrders = useCallback(async () => {
    const res = await run<ApiResponse<Order[]>>(() => OrderAPI.getAllOrders());

    if (!res) return [];

    setOrders(res.data);
    return res.data;
  }, [run]);

  const getUserOrders = useCallback(async () => {
    const res = await run<ApiResponse<Order[]>>(() => OrderAPI.getUserOrders());

    if (!res) return [];

    setOrders(res.data);
    return res.data;
  }, [run]);

  const getOrderById = useCallback(
    async (orderId: string) => {
      const res = await run<ApiResponse<Order>>(() =>
        OrderAPI.getOrderById(orderId),
      );

      if (!res) return null;

      setOrder(res.data);
      return res.data;
    },
    [run],
  );

  const createOrder = useCallback(
    async (data: CreateOrderDTO) => {
      const res = await run<ApiResponse<CreateOrderResponse>>(() =>
        OrderAPI.CreateOrder(data),
      );
      if (!res) return null;

      setOrders((prev) => [...prev, res.data.order]);
      setOrder(res.data.order);
      return res.data;
    },
    [run],
  );

  const updateOrder = useCallback(
    async (orderId: string, data: UpdateOrderDTO) => {
      const res = await run<ApiResponse<Order>>(() =>
        OrderAPI.UpdateOrder(orderId, data),
      );

      if (!res) return null;

      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));

      setOrder(res.data);

      return res.data;
    },
    [run],
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      const res = await run<ApiResponse<boolean>>(() =>
        OrderAPI.DeleteOrder(orderId),
      );

      if (!res) return false;

      setOrders((prev) => prev.filter((o) => o.id !== orderId));

      if (order?.id === orderId) setOrder(null);

      return res.data;
    },
    [run, order],
  );

  const checkoutCart = useCallback(
    async (data: CheckoutCartDTO) => {
      const res = await run<ApiResponse<CartCheckoutResponse>>(() =>
        OrderAPI.checkoutCart(data),
      );

      if (!res) return null;

      return res.data;
    },
    [run],
  );

  const verifyOrder = useCallback(
    async (data: VerifyOrderDTO) => {
      const res = await run<ApiResponse<true>>(() =>
        OrderAPI.VerifyOrder(data),
      );

      return res?.data ?? false;
    },
    [run],
  );

  return {
    orders,
    order,

    loading,
    error,

    getAllOrders,
    getUserOrders,
    getOrderById,
    createOrder,
    checkoutCart,
    updateOrder,
    deleteOrder,
    verifyOrder,
  };
}

export default useOrder;

"use client";

import { useCallback, useState } from "react";
import useRequest from "./useRequest";
import type { ApiResponse } from "@/lib/http";
import { BillingAPI } from "@/lib/api/billing.api";
import { BillingAddress } from "@/lib/types/order.types";
import { CreateBillingDTO, UpdateBillingDTO } from "@/lib/schemas/order.schema";

function useBilling() {
  const { run, loading, error } = useRequest();
  const [billingAddress, setBillingAddress] = useState<BillingAddress | null>(
    null,
  );

  const getBillingAddress = useCallback(async () => {
    const res = await run<ApiResponse<BillingAddress>>(() =>
      BillingAPI.getBillingAddress(),
    );

    if (!res) return null;

    setBillingAddress(res.data);
    return res.data;
  }, [run]);

  const createBillingAddress = useCallback(
    async (data: CreateBillingDTO) => {
      const res = await run<ApiResponse<BillingAddress>>(() =>
        BillingAPI.CreateBillingAddress(data),
      );

      if (!res) return null;

      setBillingAddress(res.data);
      return res.data;
    },
    [run],
  );

  const updateBillingAddress = useCallback(
    async (addressId: string, data: UpdateBillingDTO) => {
      const res = await run<ApiResponse<BillingAddress>>(() =>
        BillingAPI.UpdateBillingAddress(addressId, data),
      );

      if (!res) return null;

      setBillingAddress(res.data);
      return res.data;
    },
    [run],
  );

  const deleteBillingAddress = useCallback(
    async (addressId: string) => {
      const res = await run<ApiResponse<boolean>>(() =>
        BillingAPI.DeleteBillingAddress(addressId),
      );

      if (!res) return false;

      setBillingAddress(null);
      return true;
    },
    [run],
  );

  return {
    billingAddress,
    loading,
    error,
    getBillingAddress,
    createBillingAddress,
    updateBillingAddress,
    deleteBillingAddress,
  };
}

export default useBilling;

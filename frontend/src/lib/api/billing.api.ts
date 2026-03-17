import { ApiResponse, http } from "../http";
import { CreateBillingDTO, UpdateBillingDTO } from "../schemas/order.schema";
import { BillingAddress } from "../types/order.types";


export const BillingAPI = {
  getBillingAddress: () =>
    http<ApiResponse<BillingAddress>>(`/billing`, {
      method: "GET",
    }),

  CreateBillingAddress: (data: CreateBillingDTO) =>
    http<ApiResponse<BillingAddress>>(`/billing`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  UpdateBillingAddress: (id: string, data: UpdateBillingDTO) =>
    http<ApiResponse<BillingAddress>>(`/billing/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  DeleteBillingAddress: (id: string) =>
    http<ApiResponse<boolean>>(`/billing/${id}`, {
      method: "DELETE",
    }),
};

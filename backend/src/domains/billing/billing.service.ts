
import { ApiError } from "../../utils/ApiError.js";
import { prisma } from "../../prisma.js";
import { CreateBillingDTO, UpdateBillingDTO } from "./billing.schema.js";

class BillingService {
  getBillingAddress = async (userId: string) => {
    if (!userId) {
      throw ApiError.badRequest("User id is required");
    }

    const billing = await prisma.billingAddress.findUnique({
      where: { userId },
    });

    return billing;
  };

  createBillingAddress = async (userId: string, dto: CreateBillingDTO) => {
    if (!userId) {
      throw ApiError.badRequest("User id is required");
    }

    const existing = await prisma.billingAddress.findUnique({
      where: { userId },
    });

    if (existing) {
      throw ApiError.conflict("Billing address already exists");
    }

    try {
      return await prisma.billingAddress.create({
        data: {
          ...dto,
          userId,
        },
      });
    } catch (error) {
      throw ApiError.internal("Failed to create billing address");
    }
  };

  updateBillingAddress = async (id: string, dto: UpdateBillingDTO) => {
    if (!id) {
      throw ApiError.badRequest("Billing address id is required");
    }

    const existing = await prisma.billingAddress.findUnique({
      where: { id },
    });

    if (!existing) {
      throw ApiError.notFound("Billing address not found");
    }

    try {
      return await prisma.billingAddress.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      throw ApiError.internal("Failed to update billing address");
    }
  };

  deleteBillingAddress = async (id: string) => {
    if (!id) {
      throw ApiError.badRequest("Billing address id is required");
    }

    const existing = await prisma.billingAddress.findUnique({
      where: { id },
    });

    if (!existing) {
      throw ApiError.notFound("Billing address not found");
    }

    try {
      await prisma.billingAddress.delete({
        where: { id },
      });

      return true;
    } catch (error) {
      throw ApiError.internal("Failed to delete billing address");
    }
  };
}

export default BillingService;

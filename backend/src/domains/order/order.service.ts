import { prisma } from "../../prisma.js";
import { CreateOrderDTO } from "./order.schema.js";

enum PaymentStatus {
  PAID = "PAID",
  FAILED = "FAILED",
  PENDING = "PENDING",
}

class OrderService {
  getUserOrders = async (userId: string) => {
    return prisma.order.findMany({
      where: { userId, status: PaymentStatus.PAID },
      include: { course: true },
    });
  };

  getOrder = async (id: string) => {
    return prisma.order.findUnique({
      where: { id },
      include: { course: true },
    });
  };

  createOrder = async (userId: string, dto: CreateOrderDTO) => {
    const order = await prisma.order.create({
      data: {
        ...dto,
        userId,
        status: dto.status,
      },
    });

    return order;
  };

  // verifyPayment = async (dto: VerifyOrderDTO) => {
  //   const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = dto;

  //   const body = `${razorpayOrderId}|${razorpayPaymentId}`;
  //   const expectedSignature = crypto
  //     .createHmac("sha256", process.env.RAZORPAY_SECRET!)
  //     .update(body)
  //     .digest("hex");

  //   if (expectedSignature !== razorpaySignature) {
  //     throw new Error("Invalid payment signature");
  //   }

  //   const order = await prisma.order.update({
  //     where: { razorpayOrderId },
  //     data: {
  //       razorpayPaymentId,
  //       razorpaySignature,
  //       status: PaymentStatus.PAID,
  //       paidAt: new Date(),
  //     },
  //   });

  //   return order;
  // };

  updateOrder = async (id: string, data: Partial<CreateOrderDTO>) => {
    return prisma.order.update({
      where: { id },
      data,
    });
  };

  deleteOrder = async (id: string) => {
    return prisma.order.delete({
      where: { id },
    });
  };
}

export default OrderService;

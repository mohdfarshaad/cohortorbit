import { prisma } from "../../prisma.js";
import {
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "../../utils/razorpay.js";
import { CreateOrderDTO, VerifyOrderDTO } from "./order.schema.js";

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

  getAllOrders = async () => {
    return prisma.order.findMany({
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
    const { courseId, billingAddressId, notes } = dto;

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) throw new Error("Course not found");

    let billingAddress = null;
    if (billingAddressId) {
      billingAddress = await prisma.billingAddress.findUnique({
        where: { id: billingAddressId, userId },
      });
      if (!billingAddress) throw new Error("Billing address not found");
    }

    const receipt = `order_${Date.now()}_${userId.slice(-6)}`;
    const razorpayOrder = await createRazorpayOrder(course.price, receipt);

    const order = await prisma.order.create({
      data: {
        userId,
        courseId,
        price: course.price,
        currency: "INR",
        status: PaymentStatus.PENDING,
        razorpayOrderId: razorpayOrder.id,
        billingAddressId: billingAddress?.id,
        billingName: billingAddress?.name,
        billingEmail: billingAddress?.email,
        billingPhone: billingAddress?.phone,
        billingAddressLine: billingAddress?.address,
        billingCity: billingAddress?.city,
        billingState: billingAddress?.state,
        billingCountry: billingAddress?.country,
        billingZip: billingAddress?.zip,
        notes,
        receipt,
      },
    });

    return {
      order,
      razorpayOrder: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    };
  };

  verifyPayment = async (dto: VerifyOrderDTO) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = dto;

    // Verify signature
    if (
      !verifyPaymentSignature(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
      )
    ) {
      throw new Error("Invalid payment signature");
    }

    const order = await prisma.order.update({
      where: { razorpayOrderId },
      data: {
        razorpayPaymentId,
        razorpaySignature,
        status: PaymentStatus.PAID,
        paidAt: new Date(),
      },
    });

    await prisma.enrollment.upsert({
      where: {
        userId_courseId: {
          userId: order.userId,
          courseId: order.courseId,
        },
      },
      update: {},
      create: {
        userId: order.userId,
        courseId: order.courseId,
        orderId: order.id,
        status: "ACTIVE",
      },
    });

    return order;
  };

  handleWebhook = async (rawBody: Buffer, signature: string) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET!;

    if (!verifyWebhookSignature(rawBody, signature, secret)) {
      throw new Error("Invalid webhook signature");
    }

    const payload = JSON.parse(rawBody.toString());

    const event = payload.event;
    const payment = payload.payload.payment.entity;
    const razorpayOrderId = payment.order_id;

    const order = await prisma.order.findUnique({
      where: { razorpayOrderId },
    });

    if (!order) return;

    if (event === "payment.captured") {
      if (order.status === PaymentStatus.PAID) return;

      await prisma.order.update({
        where: {
          razorpayOrderId,
          status: PaymentStatus.PENDING,
        },
        data: {
          status: PaymentStatus.PAID,
          razorpayPaymentId: payment.id,
          paidAt: new Date(),
        },
      });

      await prisma.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: order.userId,
            courseId: order.courseId,
          },
        },
        update: {},
        create: {
          userId: order.userId,
          courseId: order.courseId,
          orderId: order.id,
          status: "ACTIVE",
        },
      });
    }

    if (event === "payment.failed") {
      if (order.status !== PaymentStatus.PENDING) return;

      await prisma.order.update({
        where: { razorpayOrderId },
        data: {
          status: PaymentStatus.FAILED,
          failureReason: payment.error_description,
        },
      });
    }
  };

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

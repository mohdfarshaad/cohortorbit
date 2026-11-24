import { prisma } from "../../prisma.js";
import {
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "../../utils/razorpay.js";
import {
  CheckoutCartDTO,
  CreateOrderDTO,
  VerifyOrderDTO,
} from "./order.schema.js";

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

  getAllOrders = async (userId: string) => {
    return prisma.order.findMany({
      where: {
        course: { instructorId: userId },
      },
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

  checkoutCart = async (userId: string, dto: CheckoutCartDTO) => {
    const { billingAddressId, notes } = dto;

    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { course: true },
    });

    if (!cartItems.length) {
      throw new Error("Your bag is empty");
    }

    const enrollments = await prisma.enrollment.findMany({
      where: {
        userId,
        courseId: { in: cartItems.map((item) => item.courseId) },
      },
      select: { courseId: true },
    });
    const enrolledIds = new Set(enrollments.map((item) => item.courseId));
    const purchasable = cartItems.filter(
      (item) => item.course.isPublished && !enrolledIds.has(item.courseId),
    );

    if (!purchasable.length) {
      await prisma.cartItem.deleteMany({ where: { userId } });
      throw new Error("All courses in your bag are already in your library");
    }

    const billingAddress = await prisma.billingAddress.findUnique({
      where: { id: billingAddressId, userId },
    });
    if (!billingAddress) throw new Error("Billing address not found");

    const freeCourses = purchasable.filter((item) => item.course.price === 0);
    const paidCourses = purchasable.filter((item) => item.course.price > 0);

    for (const item of freeCourses) {
      await prisma.enrollment.upsert({
        where: {
          userId_courseId: { userId, courseId: item.courseId },
        },
        update: {},
        create: { userId, courseId: item.courseId, status: "ACTIVE" },
      });
    }

    if (freeCourses.length) {
      await prisma.cartItem.deleteMany({
        where: {
          userId,
          courseId: { in: freeCourses.map((item) => item.courseId) },
        },
      });
    }

    if (!paidCourses.length) {
      return {
        enrolledFree: freeCourses.map((item) => item.course),
        requiresPayment: false,
        paidTotal: 0,
      };
    }

    const paidTotal = paidCourses.reduce(
      (sum, item) => sum + item.course.price,
      0,
    );
    const receipt = `cart_${Date.now()}_${userId.slice(-6)}`;
    const razorpayOrder = await createRazorpayOrder(paidTotal, receipt);

    const billingFields = {
      billingAddressId: billingAddress.id,
      billingName: billingAddress.name,
      billingEmail: billingAddress.email,
      billingPhone: billingAddress.phone,
      billingAddressLine: billingAddress.address,
      billingCity: billingAddress.city,
      billingState: billingAddress.state,
      billingCountry: billingAddress.country,
      billingZip: billingAddress.zip,
      notes,
      receipt,
      razorpayOrderId: razorpayOrder.id,
      currency: "INR",
      status: PaymentStatus.PENDING,
      userId,
    };

    const orders = await prisma.$transaction(
      paidCourses.map((item) =>
        prisma.order.create({
          data: {
            ...billingFields,
            courseId: item.courseId,
            price: item.course.price,
          },
          include: { course: true },
        }),
      ),
    );

    return {
      enrolledFree: freeCourses.map((item) => item.course),
      requiresPayment: true,
      paidTotal,
      orders,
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

    const orders = await prisma.order.findMany({
      where: { razorpayOrderId },
    });

    if (!orders.length) {
      throw new Error("Order not found");
    }

    const paidAt = new Date();
    await prisma.order.updateMany({
      where: { razorpayOrderId },
      data: {
        razorpayPaymentId,
        razorpaySignature,
        status: PaymentStatus.PAID,
        paidAt,
      },
    });

    for (const order of orders) {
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

    await prisma.cartItem.deleteMany({
      where: {
        userId: orders[0].userId,
        courseId: { in: orders.map((order) => order.courseId) },
      },
    });

    return prisma.order.findMany({
      where: { razorpayOrderId },
      include: { course: true },
    });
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

    const orders = await prisma.order.findMany({
      where: { razorpayOrderId },
    });

    if (!orders.length) return;

    if (event === "payment.captured") {
      if (orders.every((order) => order.status === PaymentStatus.PAID)) return;

      await prisma.order.updateMany({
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

      for (const order of orders) {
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

      await prisma.cartItem.deleteMany({
        where: {
          userId: orders[0].userId,
          courseId: { in: orders.map((order) => order.courseId) },
        },
      });
    }

    if (event === "payment.failed") {
      if (orders.every((order) => order.status !== PaymentStatus.PENDING))
        return;

      await prisma.order.updateMany({
        where: { razorpayOrderId, status: PaymentStatus.PENDING },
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

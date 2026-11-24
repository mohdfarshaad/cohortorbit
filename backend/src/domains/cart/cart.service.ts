import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";

class CartService {
  async getCart(userId: string) {
    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            instructor: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
            reviews: { select: { rating: true } },
            _count: { select: { reviews: true, lessons: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedItems = items.map((item) => {
      const { reviews, _count, ...course } = item.course;
      const ratings = reviews.map((review) => review.rating);
      const averageRating =
        ratings.length === 0
          ? 0
          : Number(
              (
                ratings.reduce((sum, rating) => sum + rating, 0) /
                ratings.length
              ).toFixed(1),
            );

      return {
        ...item,
        course: {
          ...course,
          averageRating,
          reviewCount: _count.reviews,
          lessonCount: _count.lessons,
        },
      };
    });

    const total = enrichedItems.reduce(
      (sum, item) => sum + item.course.price,
      0,
    );

    return { items: enrichedItems, total, count: enrichedItems.length };
  }

  async addItem(userId: string, courseId: string) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || !course.isPublished) {
      throw ApiError.notFound("Course not found");
    }

    const enrolled = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (enrolled) {
      throw ApiError.conflict("You are already enrolled in this course");
    }

    await prisma.cartItem.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: {},
      create: { userId, courseId },
    });

    return this.getCart(userId);
  }

  async removeItem(userId: string, courseId: string) {
    await prisma.cartItem.deleteMany({ where: { userId, courseId } });
    return this.getCart(userId);
  }

  async clear(userId: string) {
    await prisma.cartItem.deleteMany({ where: { userId } });
    return { items: [], total: 0, count: 0 };
  }
}

export default CartService;

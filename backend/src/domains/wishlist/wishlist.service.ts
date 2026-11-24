import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";

class WishlistService {
  async getWishlist(userId: string) {
    const items = await prisma.wishlistItem.findMany({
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

    return items.map((item) => {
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
  }

  async toggle(userId: string, courseId: string) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course || !course.isPublished) {
      throw ApiError.notFound("Course not found");
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return { saved: false, items: await this.getWishlist(userId) };
    }

    await prisma.wishlistItem.create({ data: { userId, courseId } });
    return { saved: true, items: await this.getWishlist(userId) };
  }

  async remove(userId: string, courseId: string) {
    await prisma.wishlistItem.deleteMany({ where: { userId, courseId } });
    return this.getWishlist(userId);
  }
}

export default WishlistService;

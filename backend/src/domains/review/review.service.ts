import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import type { CreateReviewDTO, UpdateReviewDTO } from "./review.schema.js";

class ReviewService {
  async getCourseReviews(courseId: string) {
    const reviews = await prisma.review.findMany({
      where: { courseId },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const averageRating =
      reviews.length === 0
        ? 0
        : Number(
            (
              reviews.reduce((sum, review) => sum + review.rating, 0) /
              reviews.length
            ).toFixed(1),
          );

    return { reviews, averageRating, reviewCount: reviews.length };
  }

  async getInstructorReviews(instructorId: string) {
    return prisma.review.findMany({
      where: { course: { instructorId } },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        course: {
          select: { id: true, title: true, slug: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async createReview(userId: string, courseId: string, dto: CreateReviewDTO) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (!enrollment) {
      throw ApiError.forbidden("Enroll in this course before leaving a review");
    }

    return prisma.review.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { rating: dto.rating, comment: dto.comment },
      create: {
        userId,
        courseId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });
  }

  async updateReview(userId: string, reviewId: string, dto: UpdateReviewDTO) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw ApiError.notFound("Review not found");
    if (review.userId !== userId) throw ApiError.accessDenied();

    return prisma.review.update({
      where: { id: reviewId },
      data: dto,
    });
  }

  async deleteReview(userId: string, reviewId: string) {
    const review = await prisma.review.findUnique({ where: { id: reviewId } });
    if (!review) throw ApiError.notFound("Review not found");
    if (review.userId !== userId) throw ApiError.accessDenied();

    await prisma.review.delete({ where: { id: reviewId } });
    return true;
  }
}

export default ReviewService;

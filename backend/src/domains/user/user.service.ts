import bcrypt from "bcryptjs";
import type { UploadApiResponse } from "cloudinary";
import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import {
  ChangePasswordDTO,
  UpdateCreatorProfileDTO,
  UpdateProfileDTO,
} from "./user.schema.js";

class UserService {
  async getMyProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw ApiError.unauthorized("No user found");
    }

    return user;
  }

  async updateCreatorProfile(userId: string, dto: UpdateCreatorProfileDTO) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw ApiError.notFound("No user found");
    }

    if (user.role !== "INSTRUCTOR" && user.role !== "ADMIN") {
      throw ApiError.forbidden("Only creators can update a creator profile");
    }

    return prisma.user.update({
      where: { id: userId },
      data: dto,
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        bio: true,
        websiteUrl: true,
        twitterUrl: true,
        linkedinUrl: true,
        githubUrl: true,
        youtubeUrl: true,
        role: true,
      },
    });
  }

  async getCreators(search?: string) {
    const creators = await prisma.user.findMany({
      where: {
        role: "INSTRUCTOR",
        isActive: true,
        ...(search
          ? {
              OR: [
                {
                  fullName: { contains: search, mode: "insensitive" as const },
                },
                { bio: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
        websiteUrl: true,
        twitterUrl: true,
        linkedinUrl: true,
        githubUrl: true,
        youtubeUrl: true,
        createdAt: true,
        createdCourses: {
          where: { isPublished: true },
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnailUrl: true,
            price: true,
            reviews: { select: { rating: true } },
            _count: { select: { enrollments: true, lessons: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        hostedSessions: {
          where: { startsAt: { gte: new Date() } },
          orderBy: { startsAt: "asc" },
          take: 3,
          select: {
            id: true,
            title: true,
            platform: true,
            joinUrl: true,
            startsAt: true,
            endsAt: true,
            courseId: true,
            cohortId: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return creators.map((creator) => {
      const ratings = creator.createdCourses.flatMap((course) =>
        course.reviews.map((review) => review.rating),
      );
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
        ...creator,
        courses: creator.createdCourses.map(({ reviews, ...course }) => course),
        courseCount: creator.createdCourses.length,
        studentCount: creator.createdCourses.reduce(
          (sum, course) => sum + course._count.enrollments,
          0,
        ),
        averageRating,
        reviewCount: ratings.length,
      };
    });
  }

  async getCreatorProfile(creatorId: string) {
    const creator = await prisma.user.findFirst({
      where: { id: creatorId, role: "INSTRUCTOR", isActive: true },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
        websiteUrl: true,
        twitterUrl: true,
        linkedinUrl: true,
        githubUrl: true,
        youtubeUrl: true,
        createdAt: true,
        createdCourses: {
          where: { isPublished: true },
          select: {
            id: true,
            title: true,
            slug: true,
            description: true,
            thumbnailUrl: true,
            price: true,
            createdAt: true,
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                order: true,
                duration: true,
              },
            },
            reviews: {
              select: {
                id: true,
                rating: true,
                comment: true,
                createdAt: true,
                user: { select: { id: true, fullName: true, avatarUrl: true } },
              },
              orderBy: { createdAt: "desc" },
              take: 5,
            },
            _count: {
              select: { enrollments: true, lessons: true, reviews: true },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        hostedSessions: {
          where: { startsAt: { gte: new Date() } },
          orderBy: { startsAt: "asc" },
          take: 10,
          include: {
            course: { select: { id: true, title: true, slug: true } },
            cohort: { select: { id: true, name: true } },
          },
        },
        createdCohorts: {
          orderBy: { startDate: "asc" },
          select: {
            id: true,
            name: true,
            description: true,
            imageUrl: true,
            startDate: true,
            endDate: true,
            course: { select: { id: true, title: true, slug: true } },
            _count: { select: { members: true } },
          },
        },
      },
    });

    if (!creator) {
      throw ApiError.notFound("Creator not found");
    }

    const ratings = creator.createdCourses.flatMap((course) =>
      course.reviews.map((review) => review.rating),
    );
    const averageRating =
      ratings.length === 0
        ? 0
        : Number(
            (
              ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
            ).toFixed(1),
          );

    return {
      ...creator,
      courses: creator.createdCourses,
      averageRating,
      reviewCount: ratings.length,
      courseCount: creator.createdCourses.length,
      studentCount: creator.createdCourses.reduce(
        (sum, course) => sum + course._count.enrollments,
        0,
      ),
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDTO) {
    const update = await prisma.user.update({
      where: {
        id: userId,
      },
      data: dto,
    });

    if (!update) {
      throw ApiError.notFound("No user found");
    }

    return true;
  }

  async changePassword(userId: string, dto: ChangePasswordDTO) {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw ApiError.notFound("No user found");
    }

    const isValidPassword = await bcrypt.compare(
      dto.oldPassword,
      user.hashedPassword,
    );

    if (!isValidPassword) {
      throw ApiError.badRequest("Old password is incorrect");
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    const updatePassword = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        hashedPassword: hashedPassword,
      },
    });

    if (!updatePassword) {
      throw ApiError.internal("Password is not updated");
    }

    return true;
  }

  async uploadAvatar(userId: string, filePath: string) {
    if (!userId || !filePath) {
      throw ApiError.badRequest("UserId and file are required");
    }

    const upload = (await uploadOnCloudinary(
      filePath,
      "image",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Avatar upload failed");
    }

    const avatarUrl = upload.secure_url;

    const avatar = await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
    });

    if (!avatar) {
      throw ApiError.internal("Failed to save thumbnail");
    }

    return avatarUrl;
  }
  async deleteAccount(userId: string) {
    const res = await prisma.user.delete({
      where: {
        id: userId,
      },
    });

    if (!res) {
      throw ApiError.notFound("User not found");
    }

    return true;
  }
}

export default UserService;

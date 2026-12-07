
import type { UploadApiResponse } from "cloudinary";
import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import { CreateCourseDTO, UpdateCourseDTO } from "./course.schema.js";
import { Role } from "../user/user.types.js";

const marketplaceCourseInclude = {
  instructor: {
    select: {
      id: true,
      fullName: true,
      avatarUrl: true,
    },
  },
  lessons: {
    select: {
      id: true,
      title: true,
      type: true,
      order: true,
      duration: true,
      moduleId: true,
    },
    orderBy: { order: "asc" as const },
  },
  modules: {
    select: {
      id: true,
      title: true,
      description: true,
      order: true,
      _count: { select: { quizzes: true } },
      lessons: {
        select: {
          id: true,
          title: true,
          type: true,
          order: true,
          duration: true,
        },
        orderBy: { order: "asc" as const },
      },
    },
    orderBy: { order: "asc" as const },
  },
  reviews: {
    select: { rating: true },
  },
  _count: {
    select: {
      enrollments: true,
      reviews: true,
      lessons: true,
      quizzes: true,
    },
  },
};

function withMarketplaceStats<
  T extends {
    reviews?: { rating: number }[];
    _count?: { enrollments: number; reviews: number; lessons: number };
  },
>(course: T) {
  const ratings = course.reviews?.map((review) => review.rating) ?? [];
  const averageRating =
    ratings.length === 0
      ? 0
      : Number(
          (
            ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
          ).toFixed(1),
        );

  const { reviews, ...rest } = course;

  return {
    ...rest,
    averageRating,
    reviewCount: course._count?.reviews ?? ratings.length,
    enrollmentCount: course._count?.enrollments ?? 0,
    lessonCount: course._count?.lessons ?? 0,
  };
}

class CourseService {
  async getInstructorCourses(instructorId: string) {
    const courses = await prisma.course.findMany({
      where: { instructorId },
      include: {
        enrollments: true,
        reviews: { select: { rating: true } },
        _count: {
          select: {
            enrollments: true,
            reviews: true,
            lessons: true,
          },
        },
      },
    });

    return courses.map(withMarketplaceStats);
  }

  async getInstructorCourseById(instructorId: string, id: string) {
    const course = await prisma.course.findFirst({
      where: { id, instructorId },
    });

    if (!course) {
      throw ApiError.notFound("No instructor course found");
    }

    return course;
  }

  async getCourseBySlug(slug: string, viewerId?: string) {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: marketplaceCourseInclude,
    });

    if (!course) {
      throw new ApiError(404, "Course not found");
    }

    if (!course.isPublished) {
      const isOwner = course.instructorId === viewerId;
      const isEnrolled = viewerId
        ? Boolean(
            await prisma.enrollment.findUnique({
              where: {
                userId_courseId: { userId: viewerId, courseId: course.id },
              },
            }),
          )
        : false;
      if (!isOwner && !isEnrolled) {
        throw new ApiError(404, "Course not found");
      }
    }

    return withMarketplaceStats(course);
  }

  async getInstructorCourseBySlug(instructorId: string, slug: string) {
    const course = await prisma.course.findFirst({
      where: { slug, instructorId },
      include: marketplaceCourseInclude,
    });
    if (!course) throw ApiError.notFound("Course not found");
    return withMarketplaceStats(course);
  }

  async createCourse(instructorId: string, dto: CreateCourseDTO) {
    const course = await prisma.course.create({
      data: {
        title: dto.title,
        slug: dto.slug,
        description: dto.description,
        thumbnailUrl: dto.thumbnailUrl,
        price: dto.price,
        instructorId,
      },
    });

    if (!course) {
      throw ApiError.internal("Course not created");
    }

    return course;
  }

  static async uploadCourseThumbnail(
    instructorId: string,
    courseId: string,
    filePath: string,
  ) {
    if (!courseId || !filePath) {
      throw ApiError.badRequest("CourseId and file are required");
    }

    const course = await prisma.course.findFirst({
      where: { id: courseId, instructorId },
      select: { id: true },
    });
    if (!course) throw ApiError.notFound("Course not found");

    const upload = (await uploadOnCloudinary(
      filePath,
      "image",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Thumbnail upload failed");
    }

    const thumbnailUrl = upload.secure_url;

    const updatedCourse = await prisma.course.update({
      where: { id: courseId },
      data: { thumbnailUrl },
    });

    if (!updatedCourse) {
      throw ApiError.internal("Failed to save thumbnail");
    }

    return thumbnailUrl;
  }

  private async getOwnedCourse(instructorId: string, courseId: string) {
    const course = await prisma.course.findFirst({
      where: { id: courseId, instructorId },
    });
    if (!course) throw ApiError.notFound("Course not found");
    return course;
  }

  async updateCourse(
    instructorId: string,
    courseId: string,
    data: UpdateCourseDTO,
  ) {
    await this.getOwnedCourse(instructorId, courseId);
    const updated = await prisma.course.update({
      where: { id: courseId },
      data,
    });

    return updated;
  }

  async deleteCourse(instructorId: string, courseId: string) {
    if (!courseId) {
      throw ApiError.badRequest("CourseId is required");
    }

    await this.getOwnedCourse(instructorId, courseId);
    await prisma.course.delete({ where: { id: courseId } });
    return true;
  }

  async publishCourse(
    instructorId: string,
    courseId: string,
    isPublished: boolean,
  ) {
    if (typeof isPublished !== "boolean") {
      throw ApiError.badRequest("Publish flag required");
    }

    const course = await this.getOwnedCourse(instructorId, courseId);

    if (isPublished) {
      if (!course.description?.trim()) {
        throw ApiError.badRequest("Add a course description before publishing");
      }

      const lessons = await prisma.lesson.findMany({
        where: { courseId },
        select: { title: true, type: true, content: true, videoUrl: true, resourceUrl: true },
      });
      if (lessons.length === 0) {
        throw ApiError.badRequest("Add at least one lesson before publishing");
      }

      const incomplete = lessons.find((lesson) => {
        if (lesson.type === "ARTICLE" || lesson.type === "TEXT") {
          return !lesson.content?.trim();
        }
        if (["PDF", "FILE", "RESOURCE"].includes(lesson.type)) {
          return !lesson.resourceUrl?.trim();
        }
        return !lesson.videoUrl?.trim();
      });
      if (incomplete) {
        throw ApiError.badRequest(
          `Complete the content for "${incomplete.title}" before publishing`,
        );
      }

      const emptyQuizModule = await prisma.module.findFirst({
        where: { courseId, quizzes: { some: {} }, lessons: { none: {} } },
        select: { title: true },
      });
      if (emptyQuizModule) {
        throw ApiError.badRequest(
          `Add at least one lesson to "${emptyQuizModule.title}" before publishing`,
        );
      }
    }

    return await prisma.course.update({
      where: { id: courseId },
      data: { isPublished },
    });
  }

  async getAllCourses() {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
      include: marketplaceCourseInclude,
      orderBy: { createdAt: "desc" },
    });
    return courses.map(withMarketplaceStats);
  }

  async getCourseById(id: string, viewerId: string, viewerRole: Role) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: marketplaceCourseInclude,
    });

    if (!course) throw ApiError.notFound("Course not found");
    if (
      !course.isPublished &&
      course.instructorId !== viewerId &&
      viewerRole !== Role.ADMIN
    ) {
      throw ApiError.notFound("Course not found");
    }
    return withMarketplaceStats(course);
  }
}

export default CourseService;

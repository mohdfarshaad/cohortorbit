
import type { UploadApiResponse } from "cloudinary";
import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import { CreateCourseDTO, UpdateCourseDTO } from "./course.schema.js";

class CourseService {
  async getInstructorCourses(instructorId: string) {
    const courses = await prisma.course.findMany({
      where: { instructorId },
      include: {
        enrollments: true,
      },
    });

    return courses;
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

  async getCourseBySlug(slug: string) {
    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
        instructor: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });

    if (!course) {
      throw new ApiError(404, "Course not found");
    }

    return course;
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

  static async uploadCourseThumbnail(courseId: string, filePath: string) {
    if (!courseId || !filePath) {
      throw ApiError.badRequest("CourseId and file are required");
    }

    const upload = (await uploadOnCloudinary(
      filePath,
      "image",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Thumbnail upload failed");
    }

    const thumbnailUrl = upload.secure_url;

    const course = await prisma.course.update({
      where: { id: courseId },
      data: { thumbnailUrl },
    });

    if (!course) {
      throw ApiError.internal("Failed to save thumbnail");
    }

    return thumbnailUrl;
  }

  async updateCourse(courseId: string, data: UpdateCourseDTO) {
    const updated = await prisma.course.update({
      where: { id: courseId },
      data,
    });

    return updated;
  }

  async deleteCourse(courseId: string) {
    if (!courseId) {
      throw ApiError.badRequest("CourseId is required");
    }

    await prisma.course.delete({ where: { id: courseId } });
    return true;
  }

  async publishCourse(courseId: string, isPublished: boolean) {
    if (typeof isPublished !== "boolean") {
      throw ApiError.badRequest("Publish flag required");
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw ApiError.notFound(`Course with ID ${courseId} not found`);
    }

    return await prisma.course.update({
      where: { id: courseId },
      data: { isPublished },
    });
  }

  async getAllCourses() {
    const courses = await prisma.course.findMany({
      where: { isPublished: true },
    });
    if (!courses) throw ApiError.notFound("Courses not found");
    return courses;
  }

  async getCourseById(id: string) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lessons: {
          select: {
            id: true,
            title: true,
            videoUrl: true,
          },
        },
      },
    });

    if (!course) throw ApiError.notFound("Course not found");
    return course;
  }
}

export default CourseService;

import type { UploadApiResponse } from "cloudinary";
import { ApiError } from "../../utils/ApiError.js";
import { prisma } from "../../prisma.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import type { CreateLessonDTO, UpdateLessonDTO } from "./lesson.schema.js";
import { Role } from "../user/user.types.js";

class LessonService {
  private async assertCourseAccess(
    courseId: string,
    userId: string,
    role: Role,
    manage = false,
  ) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { instructorId: true, isPublished: true },
    });
    if (!course) throw ApiError.notFound("Course not found");

    if (
      role === Role.ADMIN ||
      (role === Role.INSTRUCTOR && course.instructorId === userId)
    ) {
      return;
    }

    if (manage) throw ApiError.forbidden("You can only manage your own lessons");

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (!course.isPublished && !enrollment) {
      throw ApiError.notFound("Course not found");
    }
    if (!enrollment) {
      throw ApiError.forbidden("Enroll in this course to access its lessons");
    }
  }

  async getLessonsByCourse(courseId: string, userId: string, role: Role) {
    if (!courseId) throw ApiError.badRequest("Invalid Course ID");
    await this.assertCourseAccess(courseId, userId, role);

    return prisma.lesson.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
    });
  }

  async getLessonById(lessonId: string, userId: string, role: Role) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw ApiError.notFound("No Lesson found: Invalid lesson ID");
    }

    await this.assertCourseAccess(lesson.courseId, userId, role);
    return lesson;
  }

  async createLesson(
    instructorId: string,
    courseId: string,
    dto: CreateLessonDTO,
  ) {
    if (!dto.title || !courseId || dto.order === undefined) {
      throw ApiError.badRequest("Title, courseId and order are required");
    }

    await this.assertCourseAccess(courseId, instructorId, Role.INSTRUCTOR, true);
    if (dto.moduleId) {
      const module = await prisma.module.findFirst({
        where: { id: dto.moduleId, courseId },
      });
      if (!module) throw ApiError.badRequest("Module must belong to this course");
    }

    return prisma.lesson.create({
      data: {
        title: dto.title,
        courseId,
        order: dto.order,
        description: dto.description,
        type: dto.type ?? "VIDEO",
        content: dto.content,
        videoUrl: dto.videoUrl,
        resourceUrl: dto.resourceUrl,
        resourceName: dto.resourceName,
        duration: dto.duration,
        moduleId: dto.moduleId,
      },
    });
  }

  static async uploadLessonVideo(
    instructorId: string,
    lessonId: string,
    filePath: string,
  ) {
    if (!lessonId || !filePath) {
      throw ApiError.badRequest("LessonId and video are required");
    }

    const lessonRecord = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lessonRecord) throw ApiError.notFound("Lesson not found");
    const owner = await prisma.course.findFirst({
      where: { id: lessonRecord.courseId, instructorId },
      select: { id: true },
    });
    if (!owner) throw ApiError.forbidden("You can only manage your own lessons");

    const upload = (await uploadOnCloudinary(
      filePath,
      "video",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Video upload failed");
    }

    const videoUrl = upload.secure_url;

    const lesson = await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        videoUrl,
        type: "VIDEO",
      },
    });

    if (!lesson) {
      throw ApiError.internal("Failed to save lesson video");
    }

    return lesson;
  }

  static async uploadLessonResource(
    instructorId: string,
    lessonId: string,
    filePath: string,
    originalName?: string,
  ) {
    if (!lessonId || !filePath) {
      throw ApiError.badRequest("LessonId and file are required");
    }

    const lessonRecord = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lessonRecord) throw ApiError.notFound("Lesson not found");
    const owner = await prisma.course.findFirst({
      where: { id: lessonRecord.courseId, instructorId },
      select: { id: true },
    });
    if (!owner) throw ApiError.forbidden("You can only manage your own lessons");

    const upload = (await uploadOnCloudinary(
      filePath,
      "raw",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Resource upload failed");
    }

    const isPdf =
      originalName?.toLowerCase().endsWith(".pdf") ||
      upload.format === "pdf";

    const lesson = await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        resourceUrl: upload.secure_url,
        resourceName: originalName ?? upload.original_filename,
        type: isPdf ? "PDF" : "FILE",
      },
    });

    if (!lesson) {
      throw ApiError.internal("Failed to save lesson resource");
    }

    return lesson;
  }

  async updateLesson(
    instructorId: string,
    lessonId: string,
    dto: UpdateLessonDTO,
  ) {
    if (!Object.values(dto).some((value) => value !== undefined)) {
      throw ApiError.badRequest("At least one lesson field is required");
    }

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lesson) throw ApiError.notFound("Lesson not found");
    await this.assertCourseAccess(
      lesson.courseId,
      instructorId,
      Role.INSTRUCTOR,
      true,
    );
    if (dto.moduleId) {
      const module = await prisma.module.findFirst({
        where: { id: dto.moduleId, courseId: lesson.courseId },
      });
      if (!module) throw ApiError.badRequest("Module must belong to this course");
    }

    return prisma.lesson.update({
      where: { id: lessonId },
      data: dto,
    });
  }

  async deleteLesson(instructorId: string, lessonId: string) {
    if (!lessonId) throw ApiError.badRequest("Lesson id required");
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lesson) throw ApiError.notFound("Lesson not found");
    await this.assertCourseAccess(
      lesson.courseId,
      instructorId,
      Role.INSTRUCTOR,
      true,
    );
    await prisma.lesson.delete({ where: { id: lessonId } });
    return true;
  }
}

export default LessonService;

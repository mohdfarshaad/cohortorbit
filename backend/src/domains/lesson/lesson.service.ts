import type { UploadApiResponse } from "cloudinary";
import { ApiError } from "../../utils/ApiError.js";
import { prisma } from "../../prisma.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";
import type { CreateLessonDTO, UpdateLessonDTO } from "./lesson.schema.js";

class LessonService {
  async getLessonsByCourse(courseId: string) {
    if (!courseId) throw ApiError.badRequest("Invalid Course ID");

    return prisma.lesson.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
    });
  }

  async getLessonById(lessonId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw ApiError.notFound("No Lesson found: Invalid lesson ID");
    }

    return lesson;
  }

  async createLesson(courseId: string, dto: CreateLessonDTO) {
    if (!dto.title || !courseId || dto.order === undefined) {
      throw ApiError.badRequest("Title, courseId and order are required");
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

  static async uploadLessonVideo(lessonId: string, filePath: string) {
    if (!lessonId || !filePath) {
      throw ApiError.badRequest("LessonId and video are required");
    }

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
    lessonId: string,
    filePath: string,
    originalName?: string,
  ) {
    if (!lessonId || !filePath) {
      throw ApiError.badRequest("LessonId and file are required");
    }

    const upload = (await uploadOnCloudinary(
      filePath,
      "raw",
    )) as UploadApiResponse;

    if (!upload) {
      throw ApiError.internal("Resource upload failed");
    }

    const isPdf =
      originalName?.toLowerCase().endsWith(".pdf") ||
      upload.format === "pdf" ||
      upload.resource_type === "raw";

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

  async updateLesson(lessonId: string, dto: UpdateLessonDTO) {
    if (!Object.values(dto).some((value) => value !== undefined)) {
      throw ApiError.badRequest("At least one lesson field is required");
    }

    return prisma.lesson.update({
      where: { id: lessonId },
      data: dto,
    });
  }

  async deleteLesson(lessonId: string) {
    if (!lessonId) throw ApiError.badRequest("Lesson id required");
    await prisma.lesson.delete({ where: { id: lessonId } });
    return true;
  }
}

export default LessonService;

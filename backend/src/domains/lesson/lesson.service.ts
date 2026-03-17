import type { UploadApiResponse } from "cloudinary";
import { ApiError } from "../../utils/ApiError.js";
import { prisma } from "../../prisma.js";
import { uploadOnCloudinary } from "../../utils/cloudinary.js";

class LessonService {
  async getLessonsByCourse(courseId: string) {
    if (!courseId) throw ApiError.badRequest("Invalid Course ID");

    const lessons = await prisma.lesson.findMany({
      where: { courseId },
    });

    return lessons;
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

  async createLesson(courseId: string, title: string, order: number) {
    if (!title || !courseId || order === undefined) {
      throw ApiError.badRequest("Title, courseId and order are required");
    }

    return prisma.lesson.create({
      data: { title, courseId, order },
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
      },
    });

    if (!lesson) {
      throw ApiError.internal("Failed to save lesson video");
    }

    return { videoUrl };
  }

  async updateLesson(lessonId: string, title?: string, order?: number) {
    if (!title && order === undefined) {
      throw ApiError.badRequest("Title or Order is required");
    }

    return prisma.lesson.update({
      where: { id: lessonId },
      data: { title, order },
    });
  }

  async deleteLesson(lessonId: string) {
    if (!lessonId) throw ApiError.badRequest("Lesson id required");
    await prisma.lesson.delete({ where: { id: lessonId } });
    return true;
  }
}

export default LessonService;

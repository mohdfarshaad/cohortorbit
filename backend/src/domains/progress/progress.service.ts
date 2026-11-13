import { prisma } from "../../prisma.js";


interface LessonWithProgress {
  id: string;
  courseId: string;
  order: number;
  progress: { completed: boolean }[];
}

class ProgressService {
  async markComplete(userId: string, lessonId: string): Promise<void> {
    await prisma.userProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: { completed: true, completedAt: new Date() },
      create: {
        userId,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
    });
  }

  async getCourseProgress(userId: string, courseId: string) {
    const lessons: LessonWithProgress[] = await prisma.lesson.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
      include: {
        progress: {
          where: { userId },
          select: { completed: true },
        },
      },
    });

    const total = lessons.length;
    const completedLessons = lessons.filter(
      (l: LessonWithProgress) => l.progress[0]?.completed,
    ).length;

    const percentage =
      total === 0 ? 0 : Math.round((completedLessons / total) * 100);

    const currentLesson = lessons.find(
      (l: LessonWithProgress) => !l.progress[0]?.completed,
    );

    return {
      courseId,
      totalLessons: total,
      completedLessons,
      completedLessonIds: lessons
        .filter((lesson) => lesson.progress[0]?.completed)
        .map((lesson) => lesson.id),
      percentage,
      currentLessonId: currentLesson?.id ?? null,
    };
  }

  async getLatestProgress(userId: string) {
    const latestRecord = await prisma.userProgress.findFirst({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include: {
        lesson: { select: { courseId: true } },
      },
    });

    if (!latestRecord || !latestRecord.lesson) return null;

    return this.getCourseProgress(userId, latestRecord.lesson.courseId);
  }
}

export default ProgressService;

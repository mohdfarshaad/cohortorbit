import { prisma } from "../../prisma.js";


interface LessonWithProgress {
  id: string;
  courseId: string;
  order: number;
  progress: { completed: boolean }[];
}

class ProgressService {
  async markComplete(userId: string, lessonId: string): Promise<void> {
    const completedAt = new Date();

    await prisma.userProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
      update: { completed: true, completedAt },
      create: {
        userId,
        lessonId,
        completed: true,
        completedAt,
      },
    });

    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });

    if (!lesson) return;

    const [totalLessons, completedLessons] = await Promise.all([
      prisma.lesson.count({ where: { courseId: lesson.courseId } }),
      prisma.userProgress.count({
        where: {
          userId,
          completed: true,
          lesson: { courseId: lesson.courseId },
        },
      }),
    ]);

    if (totalLessons > 0 && completedLessons >= totalLessons) {
      await prisma.enrollment.updateMany({
        where: {
          userId,
          courseId: lesson.courseId,
          status: "ACTIVE",
        },
        data: {
          status: "COMPLETED",
          completedAt,
        },
      });
    }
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

  async getProgressOverview(userId: string) {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      select: {
        enrolledAt: true,
        status: true,
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnailUrl: true,
            price: true,
            instructor: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                progress: {
                  where: { userId },
                  select: {
                    completed: true,
                    completedAt: true,
                    updatedAt: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const overview = enrollments.map((enrollment) => {
      const { course } = enrollment;
      const totalLessons = course.lessons.length;
      const completedLessonIds = course.lessons
        .filter((lesson) => lesson.progress[0]?.completed)
        .map((lesson) => lesson.id);
      const completedLessons = completedLessonIds.length;
      const percentage =
        totalLessons === 0
          ? 0
          : Math.round((completedLessons / totalLessons) * 100);
      const currentLesson = course.lessons.find(
        (lesson) => !lesson.progress[0]?.completed,
      );
      const lastActivityAt = course.lessons.reduce<Date | null>(
        (latest, lesson) => {
          const activity =
            lesson.progress[0]?.completedAt ??
            lesson.progress[0]?.updatedAt ??
            null;

          if (!activity) return latest;
          if (!latest || activity > latest) return activity;
          return latest;
        },
        null,
      );

      return {
        courseId: course.id,
        course: {
          id: course.id,
          title: course.title,
          slug: course.slug,
          thumbnailUrl: course.thumbnailUrl,
          price: course.price,
          instructor: course.instructor,
        },
        totalLessons,
        completedLessons,
        completedLessonIds,
        percentage,
        currentLessonId: currentLesson?.id ?? null,
        lastActivityAt: lastActivityAt ?? enrollment.enrolledAt,
        enrolledAt: enrollment.enrolledAt,
        status:
          totalLessons > 0 && completedLessons >= totalLessons
            ? "COMPLETED"
            : completedLessons > 0
              ? "IN_PROGRESS"
              : "NOT_STARTED",
      };
    });

    return overview.sort(
      (first, second) =>
        second.lastActivityAt.getTime() - first.lastActivityAt.getTime(),
    );
  }
}

export default ProgressService;

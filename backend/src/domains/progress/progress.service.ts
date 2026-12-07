import { prisma } from "../../prisma.js";
import { ApiError } from "../../utils/ApiError.js";

interface LessonWithProgress {
  id: string;
  courseId: string;
  moduleId: string | null;
  order: number;
  progress: { completed: boolean }[];
}

class ProgressService {
  async refreshEnrollmentCompletion(userId: string, courseId: string) {
    const progress = await this.getCourseProgress(userId, courseId);
    if (
      progress.totalUnits > 0 &&
      progress.completedUnits === progress.totalUnits
    ) {
      await prisma.enrollment.updateMany({
        where: { userId, courseId, status: "ACTIVE" },
        data: { status: "COMPLETED", completedAt: new Date() },
      });
    }
  }

  async markComplete(userId: string, lessonId: string): Promise<void> {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });
    if (!lesson) throw ApiError.notFound("Lesson not found");

    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: lesson.courseId } },
      select: { id: true },
    });
    if (!enrollment) {
      throw ApiError.forbidden("Enroll in the course before tracking progress");
    }

    const completedAt = new Date();
    await prisma.userProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      update: { completed: true, completedAt },
      create: { userId, lessonId, completed: true, completedAt },
    });

    await this.refreshEnrollmentCompletion(userId, lesson.courseId);
  }

  async getCourseProgress(userId: string, courseId: string) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: { id: true },
    });
    if (!enrollment) {
      throw ApiError.forbidden("Enroll in the course to view its progress");
    }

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

    const [modules, legacyQuizCount, legacyAttempt] = await Promise.all([
      prisma.module.findMany({
        where: { courseId },
        select: {
          id: true,
          title: true,
          _count: { select: { quizzes: true } },
          quizAttempts: {
            where: { userId, passed: true },
            select: { id: true },
          },
        },
        orderBy: { order: "asc" },
      }),
      prisma.quiz.count({ where: { courseId, moduleId: null } }),
      prisma.quizAttempt.findFirst({
        where: { userId, courseId, moduleId: null, passed: true },
        select: { id: true },
      }),
    ]);

    const moduleProgress = modules.map((module) => {
      const moduleLessons = lessons.filter(
        (lesson) => lesson.moduleId === module.id,
      );
      const doneLessons = moduleLessons.filter(
        (lesson) => lesson.progress[0]?.completed,
      ).length;
      const hasQuiz = module._count.quizzes > 0;
      const quizPassed = module.quizAttempts.length > 0;
      return {
        moduleId: module.id,
        title: module.title,
        totalLessons: moduleLessons.length,
        completedLessons: doneLessons,
        hasQuiz,
        quizPassed,
        completed:
          doneLessons === moduleLessons.length &&
          (!hasQuiz || quizPassed),
      };
    });

    const totalAssessments =
      modules.filter((module) => module._count.quizzes > 0).length +
      (legacyQuizCount > 0 ? 1 : 0);
    const completedAssessments =
      moduleProgress.filter((module) => module.hasQuiz && module.quizPassed)
        .length +
      (legacyQuizCount > 0 && legacyAttempt ? 1 : 0);
    const totalUnits = total + totalAssessments;
    const completedUnits = completedLessons + completedAssessments;
    const percentage =
      totalUnits === 0 ? 0 : Math.round((completedUnits / totalUnits) * 100);

    const currentLesson = lessons.find(
      (l: LessonWithProgress) => !l.progress[0]?.completed,
    );

    return {
      courseId,
      totalLessons: total,
      completedLessons,
      totalAssessments,
      completedAssessments,
      totalUnits,
      completedUnits,
      moduleProgress,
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

    const enrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: latestRecord.lesson.courseId,
        },
      },
      select: { id: true },
    });
    if (!enrollment) return null;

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

    const overview = await Promise.all(enrollments.map(async (enrollment) => {
      const { course } = enrollment;
      const courseProgress = await this.getCourseProgress(userId, course.id);
      const totalLessons = courseProgress.totalLessons;
      const completedLessonIds = course.lessons
        .filter((lesson) => lesson.progress[0]?.completed)
        .map((lesson) => lesson.id);
      const completedLessons = completedLessonIds.length;
      const percentage = courseProgress.percentage;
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
        totalAssessments: courseProgress.totalAssessments,
        completedAssessments: courseProgress.completedAssessments,
        totalUnits: courseProgress.totalUnits,
        completedUnits: courseProgress.completedUnits,
        moduleProgress: courseProgress.moduleProgress,
        completedLessonIds,
        percentage,
        currentLessonId: currentLesson?.id ?? null,
        lastActivityAt: lastActivityAt ?? enrollment.enrolledAt,
        enrolledAt: enrollment.enrolledAt,
        status:
          courseProgress.totalUnits > 0 &&
          courseProgress.completedUnits >= courseProgress.totalUnits
            ? "COMPLETED"
            : courseProgress.completedUnits > 0
              ? "IN_PROGRESS"
              : "NOT_STARTED",
      };
    }));

    return overview.sort(
      (first, second) =>
        second.lastActivityAt.getTime() - first.lastActivityAt.getTime(),
    );
  }
}

export default ProgressService;

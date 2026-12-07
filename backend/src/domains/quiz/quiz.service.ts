import { prisma } from "../../prisma.js";
import { CreateQuizDTO, UpdateQuizDTO } from "./quiz.schema.js";
import { ApiError } from "../../utils/ApiError.js";
import { Role } from "../user/user.types.js";
import ProgressService from "../progress/progress.service.js";

class QuizService {
  async submitQuizAttempt(
    userId: string,
    courseId: string,
    answers: { questionId: string; answer: string }[],
    moduleId?: string,
  ) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (!enrollment) {
      throw ApiError.forbidden("Enroll in the course before taking its quiz");
    }

    const readiness = await this.canAttemptQuiz(userId, courseId, moduleId);
    if (!readiness.canAttempt) {
      throw ApiError.forbidden("Complete the module lessons before taking its quiz");
    }

    if (moduleId) {
      const module = await prisma.module.findFirst({
        where: { id: moduleId, courseId },
        select: { id: true },
      });
      if (!module) throw ApiError.notFound("Module not found for this course");
    }

    const questions = await prisma.quiz.findMany({
      where: { courseId, moduleId: moduleId ?? null },
    });

    if (!questions.length) {
      throw ApiError.notFound("Quiz not found for this module");
    }

    let correct = 0;
    questions.forEach((q) => {
      const userAnswer = answers.find(
        (a) => a.questionId === q.id,
      );
      if (userAnswer?.answer === q.answer) {
        correct++;
      }
    });

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 70;

    const attempt = moduleId
      ? await prisma.quizAttempt.upsert({
          where: { userId_moduleId: { userId, moduleId } },
          update: { score, passed, attemptCount: { increment: 1 } },
          create: { userId, courseId, moduleId, score, passed },
        })
      : await this.saveLegacyAttempt(userId, courseId, score, passed);

    if (passed) {
      await new ProgressService().refreshEnrollmentCompletion(userId, courseId);
    }

    return {
      ...attempt,
      score,
      passed,
      correct,
      total: questions.length,
    };
  }

  private async saveLegacyAttempt(
    userId: string,
    courseId: string,
    score: number,
    passed: boolean,
  ) {
    const previous = await prisma.quizAttempt.findFirst({
      where: { userId, courseId, moduleId: null },
    });
    if (previous) {
      return prisma.quizAttempt.update({
        where: { id: previous.id },
        data: { score, passed, attemptCount: { increment: 1 } },
      });
    }

    return prisma.quizAttempt.create({
      data: { userId, courseId, score, passed },
    });
  }

  private async verifyCourseOwner(instructorId: string, courseId: string) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { instructorId: true },
    });
    if (!course) throw ApiError.notFound("Course not found");
    if (course.instructorId !== instructorId) {
      throw ApiError.forbidden("You can only manage quizzes for your courses");
    }
  }

  async createQuiz(instructorId: string, dto: CreateQuizDTO) {
    await this.verifyCourseOwner(instructorId, dto.courseId);
    if (dto.moduleId) {
      const module = await prisma.module.findFirst({
        where: { id: dto.moduleId, courseId: dto.courseId },
      });
      if (!module) throw ApiError.badRequest("Module must belong to this course");
    }

    return prisma.$transaction(async (transaction) => {
      const scope = {
        courseId: dto.courseId,
        moduleId: dto.moduleId ?? null,
      };
      const affectedAttempts = await transaction.quizAttempt.findMany({
        where: scope,
        select: { userId: true },
      });
      const quiz = await transaction.quiz.create({
        data: {
          courseId: dto.courseId,
          moduleId: dto.moduleId ?? null,
          question: dto.question,
          options: dto.options,
          answer: dto.answer,
        },
      });
      await transaction.quizAttempt.deleteMany({ where: scope });
      await transaction.enrollment.updateMany({
        where: {
          courseId: dto.courseId,
          userId: { in: affectedAttempts.map((attempt) => attempt.userId) },
          status: "COMPLETED",
        },
        data: { status: "ACTIVE", completedAt: null },
      });
      return quiz;
    });
  }

  async updateQuiz(
    instructorId: string,
    id: string,
    dto: UpdateQuizDTO,
  ) {
    const quiz = await prisma.quiz.findUnique({ where: { id } });
    if (!quiz) throw ApiError.notFound("Quiz not found");
    await this.verifyCourseOwner(instructorId, quiz.courseId);
    if (dto.moduleId) {
      const module = await prisma.module.findFirst({
        where: { id: dto.moduleId, courseId: quiz.courseId },
      });
      if (!module) throw ApiError.badRequest("Module must belong to this course");
    }
    if (dto.answer !== undefined) {
      const options =
        dto.options ??
        (Array.isArray(quiz.options) ? quiz.options : []);
      if (!options.includes(dto.answer)) {
        throw ApiError.badRequest(
          "Correct answer must match one of the quiz options",
        );
      }
    }
    const nextModuleId =
      dto.moduleId === undefined ? quiz.moduleId : dto.moduleId;
    return prisma.$transaction(async (transaction) => {
      const affectedAttempts = await transaction.quizAttempt.findMany({
        where: {
          courseId: quiz.courseId,
          OR: [
            { moduleId: quiz.moduleId },
            { moduleId: nextModuleId },
          ],
        },
        select: { userId: true },
      });
      const updated = await transaction.quiz.update({
        where: { id },
        data: { ...dto, moduleId: dto.moduleId },
      });
      await transaction.quizAttempt.deleteMany({
        where: {
          courseId: quiz.courseId,
          OR: [
            { moduleId: quiz.moduleId },
            { moduleId: nextModuleId },
          ],
        },
      });
      await transaction.enrollment.updateMany({
        where: {
          courseId: quiz.courseId,
          userId: { in: affectedAttempts.map((attempt) => attempt.userId) },
          status: "COMPLETED",
        },
        data: { status: "ACTIVE", completedAt: null },
      });
      return updated;
    });
  }

  async getQuizResult(userId: string, courseId: string, moduleId?: string) {
    const result = await prisma.quizAttempt.findFirst({
      where: { userId, courseId, moduleId: moduleId ?? null },
    });

    if (!result) {
      throw ApiError.notFound("Quiz not attempted");
    }

    return result;
  }
  async canAttemptQuiz(userId: string, courseId: string, moduleId?: string) {
    const enrolled = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrolled) {
      throw ApiError.forbidden("Enroll in the course before taking its quiz");
    }

    const lessonScope = moduleId ? { courseId, moduleId } : { courseId };
    const totalLessons = await prisma.lesson.count({ where: lessonScope });
    const completedLessons = await prisma.userProgress.count({
      where: { userId, completed: true, lesson: lessonScope },
    });
    let moduleQuizzesComplete = true;
    if (!moduleId) {
      const quizModules = await prisma.module.findMany({
        where: { courseId, quizzes: { some: {} } },
        select: {
          id: true,
          quizAttempts: {
            where: { userId, passed: true },
            select: { id: true },
          },
        },
      });
      moduleQuizzesComplete = quizModules.every(
        (module) => module.quizAttempts.length > 0,
      );
    }

    return {
      canAttempt:
        totalLessons > 0 &&
        totalLessons === completedLessons &&
        moduleQuizzesComplete,
    };
  }

  async resetQuiz(userId: string, courseId: string, moduleId?: string) {
    const attempt = await prisma.quizAttempt.findFirst({
      where: { userId, courseId, moduleId: moduleId ?? null },
      select: { passed: true },
    });
    await prisma.quizAttempt.deleteMany({
      where: { userId, courseId, moduleId: moduleId ?? null },
    });
    if (attempt?.passed) {
      await prisma.enrollment.updateMany({
        where: { userId, courseId, status: "COMPLETED" },
        data: { status: "ACTIVE", completedAt: null },
      });
    }
    return true;
  }

  async getQuizByCourse(
    courseId: string,
    viewerId: string,
    viewerRole: Role,
    moduleId?: string,
    allModules = false,
  ) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { instructorId: true, isPublished: true },
    });
    if (!course) throw ApiError.notFound("Course not found");

    const isOwner =
      course.instructorId === viewerId || viewerRole === Role.ADMIN;
    const isEnrolled = isOwner
      ? true
      : Boolean(
          await prisma.enrollment.findUnique({
            where: { userId_courseId: { userId: viewerId, courseId } },
          }),
        );
    if (!isEnrolled) {
      throw ApiError.forbidden("Enroll in the course to access its quizzes");
    }

    const quiz = await prisma.quiz.findMany({
      where: {
        courseId,
        ...(allModules ? {} : { moduleId: moduleId ?? null }),
      },
      orderBy: { createdAt: "asc" },
    });
    if (isOwner) return quiz;

    return quiz.map(({ answer: _answer, ...question }) => question);
  }

  async deleteQuiz(instructorId: string, id: string) {
    const quiz = await prisma.quiz.findUnique({ where: { id } });
    if (!quiz) throw ApiError.notFound("Quiz not found");
    await this.verifyCourseOwner(instructorId, quiz.courseId);
    await prisma.$transaction(async (transaction) => {
      const scope = {
        courseId: quiz.courseId,
        moduleId: quiz.moduleId,
      };
      const affectedAttempts = await transaction.quizAttempt.findMany({
        where: scope,
        select: { userId: true },
      });
      await transaction.quiz.delete({ where: { id } });
      await transaction.quizAttempt.deleteMany({ where: scope });
      await transaction.enrollment.updateMany({
        where: {
          courseId: quiz.courseId,
          userId: { in: affectedAttempts.map((attempt) => attempt.userId) },
          status: "COMPLETED",
        },
        data: { status: "ACTIVE", completedAt: null },
      });
    });
    return true;
  }
}

export default QuizService;

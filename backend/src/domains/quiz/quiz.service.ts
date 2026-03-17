import { Quiz } from "../../../prisma/generated/client.js";
import { prisma } from "../../prisma.js";
import { CreateQuizDTO, UpdateQuizDTO } from "./quiz.schema.js";
import { ApiError } from "../../utils/ApiError.js";

class QuizService {
  async submitQuizAttempt(
    userId: string,
    courseId: string,
    answers: { questionId: string; answer: string }[],
  ) {
    const questions = (await prisma.quiz.findMany({
      where: { courseId },
    })) as Quiz[];

    if (!questions.length) {
      throw ApiError.notFound("Quiz not found for this course");
    }

    let correct = 0;
    questions.forEach((q: Quiz) => {
      const userAnswer = answers.find(
        (a: { questionId: string; answer: string }) => a.questionId === q.id,
      );
      if (userAnswer?.answer === q.answer) {
        correct++;
      }
    });

    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 70;

    const attempt = await prisma.quizAttempt.upsert({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
      update: { score, passed },
      create: { userId, courseId, score, passed },
    });

    return {
      score,
      passed,
      correct,
      total: questions.length,
    };
  }
  async createQuiz(dto: CreateQuizDTO) {
    const existing = await prisma.quiz.findFirst({
      where: { question: dto.question },
    });
    if (existing)
      throw ApiError.badRequest("Quiz already exists for this course");

    const quiz = await prisma.quiz.create({ data: dto });
    return quiz;
  }

  async updateQuiz(id: string, dto: UpdateQuizDTO) {
    const quiz = await prisma.quiz.update({
      where: { id },
      data: dto,
    });
    return quiz;
  }

  async getQuizResult(userId: string, courseId: string) {
    const result = await prisma.quizAttempt.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!result) {
      throw ApiError.notFound("Quiz not attempted");
    }

    return result;
  }
  async canAttemptQuiz(userId: string, courseId: string) {
    const totalLessons = await prisma.lesson.count({
      where: { courseId },
    });

    const completedLessons = await prisma.userProgress.count({
      where: {
        userId,
        completed: true,
        lesson: { courseId },
      },
    });

    const enrolled = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });

    if (!enrolled) {
      throw ApiError.badRequest("User not enrolled in this course");
    }

    return {
      canAttempt: totalLessons === completedLessons,
    };
  }

  async resetQuiz(userId: string, courseId: string) {
    await prisma.quizAttempt.delete({
      where: {
        userId_courseId: {
          userId,
          courseId,
        },
      },
    });
    return true;
  }

  async getQuizByCourse(courseId: string) {
    const quiz = await prisma.quiz.findMany({
      where: { courseId },
    });
    if (!quiz) throw ApiError.notFound("Quiz not found for this course");
    return quiz;
  }

  async deleteQuiz(id: string) {
    await prisma.quiz.delete({ where: { id } });
    return true;
  }
}

export default QuizService;

import type { Request, Response, NextFunction } from "express";
import QuizService from "./quiz.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  createQuizSchema,
  submitQuizAttemptSchema,
  updateQuizSchema,
} from "./quiz.schema.js";


class QuizController {
  constructor(private readonly quizService: QuizService) {}

  submitQuizAttempt = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user!.id;
      const { courseId, moduleId, answers } = submitQuizAttemptSchema.parse(
        req.body,
      );

      const result = await this.quizService.submitQuizAttempt(
        userId,
        courseId,
        answers,
        moduleId,
      );

      res.json(new ApiResponse(200, result, "Quiz submitted successfully"));
    } catch (error) {
      next(error);
    }
  };

  getQuizResult = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const courseId = String(req.params.courseId);
      const moduleId =
        typeof req.query.moduleId === "string" ? req.query.moduleId : undefined;

      const result = await this.quizService.getQuizResult(
        userId,
        courseId,
        moduleId,
      );

      res.json(new ApiResponse(200, result, "Quiz result fetched"));
    } catch (error) {
      next(error);
    }
  };

  canAttemptQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const courseId = String(req.params.courseId);
      const moduleId =
        typeof req.query.moduleId === "string" ? req.query.moduleId : undefined;

      const result = await this.quizService.canAttemptQuiz(
        userId,
        courseId,
        moduleId,
      );

      res.json(new ApiResponse(200, result, "Quiz attempt status"));
    } catch (error) {
      next(error);
    }
  };

  resetQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const courseId = String(req.params.courseId);
      const moduleId =
        typeof req.query.moduleId === "string" ? req.query.moduleId : undefined;

      await this.quizService.resetQuiz(userId, courseId, moduleId);

      res.json(new ApiResponse(200, {}, "Quiz reset successfully"));
    } catch (error) {
      next(error);
    }
  };

  createQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createQuizSchema.parse(req.body);
      const quiz = await this.quizService.createQuiz(req.user!.id, dto);
      res.json(new ApiResponse(201, quiz, "Quiz created successfully"));
    } catch (error) {
      next(error);
    }
  };

  updateQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateQuizSchema.parse(req.body);
      const quiz = await this.quizService.updateQuiz(
        req.user!.id,
        String(req.params.quizId),
        dto,
      );
      res.json(new ApiResponse(200, quiz, "Quiz updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  getQuizByCourse = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const courseId = String(req.params.courseId);
      const moduleId =
        typeof req.query.moduleId === "string" ? req.query.moduleId : undefined;
      const allModules = req.query.all === "true";
      const quiz = await this.quizService.getQuizByCourse(
        courseId,
        req.user!.id,
        req.user!.role,
        moduleId,
        allModules,
      );
      res.json(new ApiResponse(200, quiz, "Quiz fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  deleteQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.quizService.deleteQuiz(
        req.user!.id,
        String(req.params.quizId),
      );
      res.json(new ApiResponse(200, {}, "Quiz deleted successfully"));
    } catch (error) {
      next(error);
    }
  };
}

export default QuizController;

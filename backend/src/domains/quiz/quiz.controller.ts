import type { Request, Response, NextFunction } from "express";
import QuizService from "./quiz.service.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { createQuizSchema, updateQuizSchema } from "./quiz.schema.js";


class QuizController {
  constructor(private readonly quizService: QuizService) {}

  submitQuizAttempt = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const userId = req.user!.id;
      const { courseId, answers } = req.body;

      const result = await this.quizService.submitQuizAttempt(
        userId,
        courseId,
        answers,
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

      const result = await this.quizService.getQuizResult(userId, courseId);

      res.json(new ApiResponse(200, result, "Quiz result fetched"));
    } catch (error) {
      next(error);
    }
  };

  canAttemptQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const courseId = String(req.params.courseId);

      const result = await this.quizService.canAttemptQuiz(userId, courseId);

      res.json(new ApiResponse(200, result, "Quiz attempt status"));
    } catch (error) {
      next(error);
    }
  };

  resetQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.id;
      const courseId = String(req.params.courseId);

      await this.quizService.resetQuiz(userId, courseId);

      res.json(new ApiResponse(200, {}, "Quiz reset successfully"));
    } catch (error) {
      next(error);
    }
  };

  createQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = createQuizSchema.parse(req.body);
      const quiz = await this.quizService.createQuiz(dto);
      res.json(new ApiResponse(201, quiz, "Quiz created successfully"));
    } catch (error) {
      next(error);
    }
  };

  updateQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = updateQuizSchema.parse(req.body);
      const quiz = await this.quizService.updateQuiz(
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
      const quiz = await this.quizService.getQuizByCourse(courseId);
      res.json(new ApiResponse(200, quiz, "Quiz fetched successfully"));
    } catch (error) {
      next(error);
    }
  };

  deleteQuiz = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.quizService.deleteQuiz(String(req.params.quizId));
      res.json(new ApiResponse(200, {}, "Quiz deleted successfully"));
    } catch (error) {
      next(error);
    }
  };
}

export default QuizController;

import { Router } from "express";
import QuizService from "./quiz.service.js";
import QuizController from "./quiz.controller.js";
import {
  isInstructorOrAdmin,
  verifyJWT,
} from "../../middlewares/auth.middleware.js";


const router = Router();
const service = new QuizService();
const controller = new QuizController(service);

router.post("/", verifyJWT, isInstructorOrAdmin, controller.createQuiz);
router.put("/:quizId", verifyJWT, isInstructorOrAdmin, controller.updateQuiz);
router.delete("/:quizId", verifyJWT, isInstructorOrAdmin, controller.deleteQuiz);
router.get("/course/:courseId", verifyJWT, controller.getQuizByCourse);

router.post("/attempt", verifyJWT, controller.submitQuizAttempt);
router.get("/result/:courseId", verifyJWT, controller.getQuizResult);
router.get("/can-attempt/:courseId", verifyJWT, controller.canAttemptQuiz);
router.delete("/reset/:courseId", verifyJWT, controller.resetQuiz);

export default router;

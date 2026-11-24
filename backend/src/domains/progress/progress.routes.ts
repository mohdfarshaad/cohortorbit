import { Router } from "express";
import ProgressService from "./progress.service.js";
import ProgressController from "./progress.controller.js";
import { isStudent, verifyJWT } from "../../middlewares/auth.middleware.js";


const router = Router();
const service = new ProgressService();
const controller = new ProgressController(service);

// Mark lesson complete
router.post(
  "/lessons/:lessonId/complete",
  verifyJWT,
  isStudent,
  controller.markComplete,
);

router.get("/latest", verifyJWT, isStudent, controller.getLatestProgress);

router.get("/overview", verifyJWT, isStudent, controller.getProgressOverview);

// Get course progress
router.get(
  "/course/:courseId",
  verifyJWT,
  isStudent,
  controller.getCourseProgress,
);

export default router;

import { Router } from "express";
import LessonService from "./lesson.service.js";
import LessonController from "./lesson.controller.js";
import { isInstructor, verifyJWT } from "../../middlewares/auth.middleware.js";
import { uploadLessonAssets } from "../../utils/multer.js";


const router = Router();
const service = new LessonService();
const controller = new LessonController(service);

// Get all lessons of a course
router.get("/:courseId", verifyJWT, controller.getLessonsByCourse);

// Get lesson by ID
router.get("/:lessonId", verifyJWT, controller.getLessonById);

// Create lesson
router.post("/:courseId", verifyJWT, isInstructor, controller.createLesson);

// Upload Lesson Video
router.post(
  "/:lessonId/video",
  verifyJWT,
  isInstructor,
  uploadLessonAssets.fields([{ name: "video", maxCount: 1 }]),
  LessonController.uploadLessonVideo,
);

// Update lesson
router.put("/:lessonId", verifyJWT, isInstructor, controller.updateLesson);

// Delete lesson
router.delete("/:lessonId", verifyJWT, isInstructor, controller.deleteLesson);

export default router;

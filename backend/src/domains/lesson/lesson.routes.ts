import { Router } from "express";
import LessonService from "./lesson.service.js";
import LessonController from "./lesson.controller.js";
import { isInstructor, verifyJWT } from "../../middlewares/auth.middleware.js";
import { uploadLessonAssets } from "../../utils/multer.js";

const router = Router();
const service = new LessonService();
const controller = new LessonController(service);

router.get("/course/:courseId", verifyJWT, controller.getLessonsByCourse);
router.get("/item/:lessonId", verifyJWT, controller.getLessonById);
router.get("/:courseId", verifyJWT, controller.getLessonsByCourse);

router.post("/:courseId", verifyJWT, isInstructor, controller.createLesson);

router.post(
  "/:lessonId/video",
  verifyJWT,
  isInstructor,
  uploadLessonAssets.fields([{ name: "video", maxCount: 1 }]),
  LessonController.uploadLessonVideo,
);

router.post(
  "/:lessonId/resource",
  verifyJWT,
  isInstructor,
  uploadLessonAssets.fields([
    { name: "resource", maxCount: 1 },
    { name: "file", maxCount: 1 },
  ]),
  LessonController.uploadLessonResource,
);

router.put("/:lessonId", verifyJWT, isInstructor, controller.updateLesson);
router.delete("/:lessonId", verifyJWT, isInstructor, controller.deleteLesson);

export default router;

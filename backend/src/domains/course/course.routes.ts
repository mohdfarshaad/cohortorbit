import { Router } from "express";
import CourseService from "./course.service.js";
import CourseController from "./course.controller.js";
import {
  isInstructor,
  optionalJWT,
  verifyJWT,
} from "../../middlewares/auth.middleware.js";
import { uploadLessonAssets } from "../../utils/multer.js";


const router = Router();
const service = new CourseService();
const controller = new CourseController(service);

router.get("/me", verifyJWT, isInstructor, controller.getInstructorCourses);
router.get(
  "/instructor/slug/:slug",
  verifyJWT,
  isInstructor,
  controller.getInstructorCourseBySlug,
);

router.get("/", controller.getAllCourses);
router.get("/slug/:slug", optionalJWT, controller.getCourseBySlug);
router.get("/:courseId", verifyJWT, controller.getCourseById);

router.post("/", verifyJWT, isInstructor, controller.createCourse);
router.put("/:courseId", verifyJWT, isInstructor, controller.updateCourse);
router.delete("/:courseId", verifyJWT, isInstructor, controller.deleteCourse);

router.patch(
  "/:courseId/publish",
  verifyJWT,
  isInstructor,
  controller.publishCourse,
);
router.post(
  "/:courseId/thumbnail",
  verifyJWT,
  isInstructor,
  uploadLessonAssets.fields([{ name: "thumbnail", maxCount: 1 }]),
  controller.uploadCourseThumbnail,
);

export default router;

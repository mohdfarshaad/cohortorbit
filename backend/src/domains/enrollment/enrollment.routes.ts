import { Router } from "express";
import EnrollmentService from "./enrollment.service.js";
import EnrollmentController from "./enrollment.controller.js";
import { isInstructor, isStudent, verifyJWT } from "../../middlewares/auth.middleware.js";


const router = Router();
const service = new EnrollmentService();
const controller = new EnrollmentController(service);

router.post("/:courseId", verifyJWT, isStudent, controller.toggleEnrollment);
router.get("/courses/me", verifyJWT, isStudent, controller.getStudentCourses);
router.get(
  "/courses/:courseId/students",
  verifyJWT,
  isInstructor,
  controller.getEnrolledStudents,
);
router.get(
  "/instructor/",
  verifyJWT,
  isInstructor,
  controller.getTotalEnrollments,
);

export default router;

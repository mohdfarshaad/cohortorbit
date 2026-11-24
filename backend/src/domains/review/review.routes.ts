import { Router } from "express";
import ReviewService from "./review.service.js";
import ReviewController from "./review.controller.js";
import { isInstructor, isStudent, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();
const controller = new ReviewController(new ReviewService());

router.get("/course/:courseId", controller.getCourseReviews);
router.get("/instructor", verifyJWT, isInstructor, controller.getInstructorReviews);
router.post("/:courseId", verifyJWT, isStudent, controller.createReview);
router.put("/:reviewId", verifyJWT, isStudent, controller.updateReview);
router.delete("/:reviewId", verifyJWT, isStudent, controller.deleteReview);

export default router;

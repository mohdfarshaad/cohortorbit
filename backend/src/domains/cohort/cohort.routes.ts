import { Router } from "express";
import {
  isInstructor,
  isStudent,
  verifyJWT,
} from "../../middlewares/auth.middleware.js";
import CohortController from "./cohort.controller.js";
import CohortService from "./cohort.service.js";
import { uploadLessonAssets } from "../../utils/multer.js";

const router = Router();
const service = new CohortService();
const controller = new CohortController(service);

router.get("/me", verifyJWT, isStudent, controller.getMyCohorts);
router.get(
  "/instructor",
  verifyJWT,
  isInstructor,
  controller.getInstructorCohorts,
);

router.get("/discover", controller.getDiscoverCohorts);
router.get("/course/:courseId", controller.getCourseCohorts);

router.post("/", verifyJWT, isInstructor, controller.createCohort);

router.get("/:cohortId/preview", controller.getCohortPreview);
router.get("/:cohortId", verifyJWT, controller.getCohortById);
router.put("/:cohortId", verifyJWT, isInstructor, controller.updateCohort);
router.post(
  "/:cohortId/image",
  verifyJWT,
  isInstructor,
  uploadLessonAssets.fields([{ name: "image", maxCount: 1 }]),
  controller.uploadCohortImage,
);
router.delete("/:cohortId", verifyJWT, isInstructor, controller.deleteCohort);

router.post("/:cohortId/join", verifyJWT, isStudent, controller.joinCohort);
router.delete("/:cohortId/leave", verifyJWT, isStudent, controller.leaveCohort);
router.delete(
  "/:cohortId/members/:userId",
  verifyJWT,
  isInstructor,
  controller.removeMember,
);

export default router;

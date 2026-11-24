import { Router } from "express";
import {
  isInstructor,
  verifyJWT,
} from "../../middlewares/auth.middleware.js";
import LiveSessionController from "./liveSession.controller.js";
import LiveSessionService from "./liveSession.service.js";

const router = Router();
const service = new LiveSessionService();
const controller = new LiveSessionController(service);

router.get("/upcoming", verifyJWT, controller.getUpcomingForUser);
router.get(
  "/instructor",
  verifyJWT,
  isInstructor,
  controller.getInstructorSessions,
);

router.get("/course/:courseId", controller.getSessionsByCourse);
router.get(
  "/cohort/:cohortId",
  verifyJWT,
  controller.getSessionsByCohort,
);

router.post("/", verifyJWT, isInstructor, controller.createSession);

router.get("/:sessionId", verifyJWT, controller.getSessionById);
router.put(
  "/:sessionId",
  verifyJWT,
  isInstructor,
  controller.updateSession,
);
router.delete(
  "/:sessionId",
  verifyJWT,
  isInstructor,
  controller.deleteSession,
);

export default router;

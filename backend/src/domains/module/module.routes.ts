import { Router } from "express";
import { isInstructor, verifyJWT } from "../../middlewares/auth.middleware.js";
import ModuleController from "./module.controller.js";
import ModuleService from "./module.service.js";

const router = Router();
const service = new ModuleService();
const controller = new ModuleController(service);

router.get("/course/:courseId", controller.getModulesByCourse);

router.post("/", verifyJWT, isInstructor, controller.createModule);
router.put("/:moduleId", verifyJWT, isInstructor, controller.updateModule);
router.delete("/:moduleId", verifyJWT, isInstructor, controller.deleteModule);

export default router;

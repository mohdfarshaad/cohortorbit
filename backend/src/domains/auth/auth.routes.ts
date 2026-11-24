import { Router } from "express";
import AuthService from "./auth.service.js";
import AuthController from "./auth.controller.js";
import { verifyJWT } from "../../middlewares/auth.middleware.js";


const router = Router();
const service = new AuthService();
const controller = new AuthController(service);

router.post("/login", controller.login);
router.post("/register", controller.register);
router.post("/forgot-password", controller.forgotPassword);
router.post("/reset-password", controller.resetPassword);
router.post("/logout", verifyJWT, controller.logout);
router.get("/me", verifyJWT, controller.getProfile);
router.post("/refresh", controller.refresh);

export default router;

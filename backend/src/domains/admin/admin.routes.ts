import { Router } from "express";
import { isAdmin, verifyJWT } from "../../middlewares/auth.middleware.js";
import AdminController from "./admin.controller.js";
import AdminService from "./admin.service.js";

const router = Router();
const service = new AdminService();
const controller = new AdminController(service);

router.use(verifyJWT, isAdmin);

router.get("/analytics", controller.getAnalytics);

router.get("/users", controller.getUsers);
router.patch("/users/:userId/status", controller.updateUserStatus);
router.patch("/users/:userId/role", controller.updateUserRole);

router.delete("/posts/:postId", controller.deletePost);
router.delete("/comments/:commentId", controller.deleteComment);

export default router;

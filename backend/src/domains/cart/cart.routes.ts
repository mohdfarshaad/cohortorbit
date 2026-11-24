import { Router } from "express";
import CartService from "./cart.service.js";
import CartController from "./cart.controller.js";
import { isStudent, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();
const controller = new CartController(new CartService());

router.get("/", verifyJWT, isStudent, controller.getCart);
router.delete("/", verifyJWT, isStudent, controller.clear);
router.post("/:courseId", verifyJWT, isStudent, controller.addItem);
router.delete("/:courseId", verifyJWT, isStudent, controller.removeItem);

export default router;

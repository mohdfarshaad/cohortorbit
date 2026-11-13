import { Router } from "express";
import OrderService from "./order.service.js";
import OrderController from "./order.controller.js";
import { isInstructor, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

const orderService = new OrderService();
const orderController = new OrderController(orderService);

router.get("/orders", verifyJWT, orderController.getUserOrders);
router.get("/:id", verifyJWT, orderController.getOrderById);
router.post("/", verifyJWT, orderController.createRazorpayOrder);
router.post("/verify", verifyJWT, orderController.verifyPayment);

router.get("/", verifyJWT, isInstructor, orderController.getUserOrders);
router.put("/:id", verifyJWT, orderController.updateOrder);
router.delete("/:id", verifyJWT, isInstructor, orderController.deleteOrder);
router.post("/webhook", orderController.webhook);

export default router;

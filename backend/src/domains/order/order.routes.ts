import { Router } from "express";
import OrderService from "./order.service.js";
import OrderController from "./order.controller.js";
import { isInstructor, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();

const orderService = new OrderService();
const orderController = new OrderController(orderService);

// Specific routes first
router.get("/purchases", verifyJWT, orderController.getUserOrders);

router.post("/verify", verifyJWT, orderController.verifyPayment);
router.post("/checkout-cart", verifyJWT, orderController.checkoutCart);

router.post("/webhook", orderController.webhook);

// Admin/instructor: retrieve all orders
router.get("/", verifyJWT, isInstructor, orderController.getAllOrders);

// General authenticated order operations
router.get("/:id", verifyJWT, orderController.getOrderById);

router.post("/", verifyJWT, orderController.createRazorpayOrder);

router.put("/:id", verifyJWT, orderController.updateOrder);

router.delete("/:id", verifyJWT, isInstructor, orderController.deleteOrder);

export default router;

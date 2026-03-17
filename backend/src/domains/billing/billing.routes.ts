import { Router } from "express";
import BillingService from "./billing.service.js";
import BillingController from "./billing.controller.js";
import { verifyJWT } from "../../middlewares/auth.middleware.js";


const router = Router();

const service = new BillingService();
const controller = new BillingController(service);

router.get("/", verifyJWT, controller.getBillingAddress);
router.post("/", verifyJWT, controller.createBillingAddress);
router.put("/:id", verifyJWT, controller.updateBillingAddress);
router.delete("/:id", verifyJWT, controller.deleteBillingAddress);

export default router;

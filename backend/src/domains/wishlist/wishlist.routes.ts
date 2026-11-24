import { Router } from "express";
import WishlistService from "./wishlist.service.js";
import WishlistController from "./wishlist.controller.js";
import { isStudent, verifyJWT } from "../../middlewares/auth.middleware.js";

const router = Router();
const controller = new WishlistController(new WishlistService());

router.get("/", verifyJWT, isStudent, controller.getWishlist);
router.post("/:courseId", verifyJWT, isStudent, controller.toggle);
router.delete("/:courseId", verifyJWT, isStudent, controller.remove);

export default router;

import { Router } from "express";
import UserService from "./user.service.js";
import UserController from "./user.controller.js";
import { upload } from "../../middlewares/multer.middleware.js";
import {
  isInstructorOrAdmin,
  verifyJWT,
} from "../../middlewares/auth.middleware.js";

const router = Router();
const service = new UserService();
const controller = new UserController(service);

router.get("/creators", controller.getCreators);
router.get("/creators/:creatorId", controller.getCreatorProfile);

router.put(
  "/creator-profile",
  verifyJWT,
  isInstructorOrAdmin,
  controller.updateCreatorProfile,
);

router.get("/me", verifyJWT, controller.getProfile);
router.put("/profile", verifyJWT, controller.updateProfile);
router.put("/me/password", verifyJWT, controller.updatePassword);
router.post(
  "/me/avatar",
  verifyJWT,
  upload.fields([{ name: "avatar" }]),
  controller.uploadAvatar,
);
router.delete("/account/delete", verifyJWT, controller.deleteAccount);

export default router;

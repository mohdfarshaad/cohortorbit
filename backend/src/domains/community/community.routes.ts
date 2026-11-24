import { Router } from "express";
import { verifyJWT } from "../../middlewares/auth.middleware.js";
import CommunityController from "./community.controller.js";
import CommunityService from "./community.service.js";

const router = Router();
const service = new CommunityService();
const controller = new CommunityController(service);

router.get("/feed", verifyJWT, controller.getFeed);

router.get("/course/:courseId", verifyJWT, controller.getCoursePosts);
router.post("/course/:courseId", verifyJWT, controller.createPost);

router.delete("/posts/:postId", verifyJWT, controller.deletePost);
router.post("/posts/:postId/like", verifyJWT, controller.toggleLike);
router.post("/posts/:postId/comments", verifyJWT, controller.addComment);

router.delete("/comments/:commentId", verifyJWT, controller.deleteComment);

export default router;

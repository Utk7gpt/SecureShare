
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
    shareLimiter,
    publicShareLimiter
} from "../middleware/rateLimitMiddleware.js";
import {
    createShareLink,
    getSharedFile,
    revokeShareLink,
    getMyShares
} from "../controllers/shareController.js";
const router = express.Router();

router.post("/", authMiddleware, shareLimiter, createShareLink);

router.get("/my-shares", authMiddleware, getMyShares);

router.patch("/:id/revoke", authMiddleware, revokeShareLink);

router.get("/:token", publicShareLimiter, getSharedFile);
export default router;



import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { shareLimiter } from "../middleware/rateLimitMiddleware.js";
import {
    createShareLink,
    getSharedFile,
    revokeShareLink,
    getMyShares
} from "../controllers/shareController.js";
const router = express.Router();

// Temporary route test
router.get("/test", (req, res) => {
    res.send("Share routes working");
});

router.post("/", authMiddleware, shareLimiter, createShareLink);

router.get("/my-shares", authMiddleware, getMyShares);

router.patch("/:id/revoke", authMiddleware, revokeShareLink);

router.get("/:token", getSharedFile);
export default router;


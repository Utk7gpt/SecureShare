import express from "express";

import {
    signup,
    login
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
const router = express.Router();

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);

router.get("/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Access granted",
        user: req.user
    });
});

export default router;

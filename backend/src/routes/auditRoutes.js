
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getMyAuditLogs } from "../controllers/auditController.js";
console.log("AUDIT ROUTER FILE LOADED");
const router = express.Router();

// Only authenticated users can view their own activity logs
router.get("/my-logs", authMiddleware, getMyAuditLogs);
router.get("/test", (req, res) => {
    res.json({ message: "Audit routes are working" });
});
export default router;

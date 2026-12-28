
import AuditLog from "../models/AuditLog.js";

export const getMyAuditLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find({
            user: req.user.id
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({
            message: "Activity logs fetched successfully",
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Fetch audit logs error:", error);

        return res.status(500).json({
            message: "Could not fetch activity logs"
        });
    }
};

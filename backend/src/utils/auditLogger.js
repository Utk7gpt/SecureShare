
import AuditLog from "../models/AuditLog.js";

const logActivity = async ({
    userId,
    action,
    resourceId = null,
    details = "",
    req
}) => {
    try {
        console.log("Audit logging started:", action);

        const auditRecord = await AuditLog.create({
            user: userId,
            action,
            resourceId,
            details,
            ipAddress: req?.ip || ""
        });

        console.log("Audit record saved:", auditRecord._id);

        return auditRecord;

    } catch (error) {
        console.error("Audit logging failed:", error.message);
        return null;
    }
};

export default logActivity;

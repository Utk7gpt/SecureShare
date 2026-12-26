
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            required: true,
            enum: [
                "SIGNUP",
                "LOGIN",
                "FILE_UPLOAD",
                "FILE_DOWNLOAD",
                "FILE_DELETE",
                "SHARE_CREATE",
                "SHARE_REVOKE"
            ]
        },

        resourceId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },

        details: {
            type: String,
            default: ""
        },

        ipAddress: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;

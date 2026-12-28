import crypto from "crypto";
import Share from "../models/Share.js";
import File from "../models/File.js";
import path from "path";
import logActivity from "../utils/auditLogger.js";

export const createShareLink = async (req, res) => {
    try {
        const { fileId, expiresInHours } = req.body;

        // 1. Check whether file exists and belongs to user
        const file = await File.findOne({
            _id: fileId,
            owner: req.user.id
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        // 2. Validate expiration time
        const hours = Number(expiresInHours);

        if (!Number.isFinite(hours) || hours <= 0 || hours > 168) {
            return res.status(400).json({
                message: "Expiration must be between 1 and 168 hours"
            });
        }

        // 3. Generate a secure random token
        const token = crypto.randomBytes(32).toString("hex");

        // 4. Calculate expiration date
        const expiresAt = new Date(
            Date.now() + hours * 60 * 60 * 1000
        );

        // 5. Save sharing link in database
        const share = await Share.create({
            file: file._id,
            owner: req.user.id,
            token,
            expiresAt
        });
        await logActivity({
    userId: req.user.id,
    action: "SHARE_CREATE",
    resourceId: share._id,
    details: `Created share link for file: ${file.originalName}`,
    req
});

        // 6. Return sharing link
        res.status(201).json({
            message: "Share link created successfully",
            shareLink: `${req.protocol}://${req.get("host")}/api/shares/${token}`,
            expiresAt: share.expiresAt
        });

    } catch (error) {
        console.error("Create share link error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid file ID"
            });
        }

        res.status(500).json({
            message: "Could not create share link"
        });
    }
};


export const getSharedFile = async (req, res) => {
    try {
        const { token } = req.params;

        // 1. Find the sharing link
        const share = await Share.findOne({ token });

        if (!share) {
            return res.status(404).json({
                message: "Invalid sharing link"
            });
        }

        // 2. Check whether link is revoked
        if (share.isRevoked) {
            return res.status(403).json({
                message: "This sharing link has been revoked"
            });
        }

        // 3. Check expiration
        if (share.expiresAt < new Date()) {
            return res.status(403).json({
                message: "This sharing link has expired"
            });
        }

        // 4. Find the actual file
        const file = await File.findById(share.file);

        if (!file) {
            return res.status(404).json({
                message: "Shared file not found"
            });
        }

        // 5. Send file for download
        const filePath = path.join(
            process.cwd(),
            "uploads",
            file.storedName
        );

        return res.download(filePath, file.originalName);

    } catch (error) {
        console.error("Shared download error:", error);

        return res.status(500).json({
            message: "Could not download shared file"
        });
    }
};


export const revokeShareLink = async (req, res) => {
    try {
        const { id } = req.params;

        console.log("Requested Share ID:", id);
        console.log("Authenticated User ID:", req.user.id);

        const share = await Share.findOneAndUpdate(
            {
                _id: id,
                owner: req.user.id
            },
            {
                $set: { isRevoked: true }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!share) {
            return res.status(404).json({
                message: "Share link not found"
            });
        }

        console.log("Updated Share:", share);
        
        await logActivity({
            userId: req.user.id,
            action: "SHARE_REVOKE",
            resourceId: share._id,
            details: "Share link revoked",
            req
        });
        return res.status(200).json({
            message: "Share link revoked successfully",
            shareId: share._id,
            isRevoked: share.isRevoked
        });

    } catch (error) {
        console.error("Revoke share link error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid share ID"
            });
        }

        return res.status(500).json({
            message: "Could not revoke share link"
        });
    }
};


export const getMyShares = async (req, res) => {
    try {
        // Find all sharing links created by logged-in user
        const shares = await Share.find({
            owner: req.user.id
        })
        .populate("file", "originalName")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Sharing links fetched successfully",
            count: shares.length,
            shares
        });

    } catch (error) {
        console.error("Get my shares error:", error);

        return res.status(500).json({
            message: "Could not fetch sharing links"
        });
    }
};

import logActivity from "../utils/auditLogger.js";
import File from "../models/File.js";
import path from "path";
import fs from "fs";

// UPLOAD FILE

export const uploadFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a file"
            });
        }

        const file = await File.create({
            originalName: req.file.originalname,
            storedName: req.file.filename,
            mimeType: req.file.mimetype,
            size: req.file.size,
            owner: req.user.id
        });

        await logActivity({
            userId: req.user.id,
            action: "FILE_UPLOAD",
            resourceId: file._id,
            details: `Uploaded file: ${file.originalName}`,
            req
        });

        return res.status(201).json({
            message: "File uploaded successfully",
            file: {
                id: file._id,
                name: file.originalName,
                size: file.size
            }
        });

    } catch (error) {
        console.error("Upload error:", error);

        if (req.file?.path) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A file with this name already exists in your account"
            });
        }

        return res.status(500).json({
            message: "File upload failed"
        });
    }
};



// GET MY FILES
export const getMyFiles = async (req, res) => {
    try {
        const files = await File.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Files fetched successfully",
            count: files.length,
            files: files.map(file => ({
                id: file._id,
                name: file.originalName,
                type: file.mimeType,
                size: file.size,
                uploadedAt: file.createdAt
            }))
        });

    } catch (error) {
        console.error("Get files error:", error);

        return res.status(500).json({
            message: "Unable to fetch files"
        });
    }
};


// DOWNLOAD FILE
export const downloadFile = async (req, res) => {
    try {
        const file = await File.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        const filePath = path.join(
            process.cwd(),
            "uploads",
            file.storedName
        );

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                message: "Physical file not found"
            });
        }
        await logActivity({
            userId: req.user.id,
            action: "FILE_DOWNLOAD",
            resourceId: file._id,
            details: `Downloaded file: ${file.originalName}`,
            req
        });
        return res.download(filePath, file.originalName);

    } catch (error) {
        console.error("Download error:", error);

        if (error.name === "CastError") {
            return res.status(404).json({
                message: "Invalid file ID"
            });
        }

        return res.status(500).json({
            message: "Download failed"
        });
    }
};



export const deleteFile = async (req, res) => {
    let filePath;
    let quarantinePath;
    let fileMoved = false;

    try {
        // 1. Verify ownership
        const file = await File.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!file) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        // 2. Define file paths
        filePath = path.join(
            process.cwd(),
            "uploads",
            file.storedName
        );

        quarantinePath = path.join(
            process.cwd(),
            "quarantine",
            file.storedName
        );

        // 3. Move physical file to quarantine
        try {
            await fs.promises.rename(filePath, quarantinePath);
            fileMoved = true;
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }
        }

        // 4. Delete MongoDB metadata
        
        try {

            const result = await File.deleteOne({
                _id: file._id,
                owner: req.user.id
            });

            if (result.deletedCount !== 1) {
                throw new Error("Database deletion failed");
            }

        } catch (error) {
            // Restore physical file if database deletion fails
            if (fileMoved) {
                await fs.promises.rename(
                    quarantinePath,
                    filePath
                );
                fileMoved = false;
            }

            throw error;
        }

        // 5. Permanently delete quarantined file
        if (fileMoved) {
            try {
                await fs.promises.unlink(quarantinePath);
            } catch (error) {
                console.error(
                    "Quarantine cleanup failed:",
                    error.message
                );
            }
        }

        // 6. Record audit activity
        await logActivity({
            userId: req.user.id,
            action: "FILE_DELETE",
            resourceId: file._id,
            details: `Deleted file: ${file.originalName}`,
            req
        });

        return res.status(200).json({
            message: "File deleted successfully"
        });

    } catch (error) {
        console.error("Delete error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid file ID"
            });
        }

        return res.status(500).json({
            message: "File deletion failed"
        });
    }
};

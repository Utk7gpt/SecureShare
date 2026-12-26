
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import multer from "multer";
import validateFileContent from "../middleware/fileValidationMiddleware.js";
import { uploadLimiter } from "../middleware/rateLimitMiddleware.js";
import { downloadLimiter } from "../middleware/rateLimitMiddleware.js";
import {
    uploadFile,
    getMyFiles,
    downloadFile,
    deleteFile
} from "../controllers/fileController.js";

const router = express.Router();

// Get logged-in user's files
router.get(
    "/my-files",
    authMiddleware,
    getMyFiles
);

// Delete a file
router.delete(
    "/:id",
    authMiddleware,
    deleteFile
);

// Download a file
router.get(
    "/:id/download",
    authMiddleware,
    downloadLimiter,
    downloadFile
);

// Upload a file with rate limiting
router.post(
    "/upload",
    authMiddleware,
    uploadLimiter,
    (req, res, next) => {
        upload.single("file")(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === "LIMIT_FILE_SIZE") {
                    return res.status(400).json({
                        message: "File size cannot exceed 10 MB"
                    });
                }

                return res.status(400).json({
                    message: err.message
                });
            }

            if (err) {
                return res.status(400).json({
                    message: err.message
                });
            }

            next();
        });
    },
    validateFileContent,
    uploadFile
);

export default router;

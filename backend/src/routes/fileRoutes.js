import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import multer from "multer";

import {
    uploadFile,
    getMyFiles,
    downloadFile,
    deleteFile
} from "../controllers/fileController.js";

import validateFileContent from "../middleware/fileValidationMiddleware.js";

import {
    uploadLimiter,
    downloadLimiter
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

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
router.get(
    "/my-files",
    authMiddleware,
    getMyFiles
);

router.delete(
    "/:id",
    authMiddleware,
    deleteFile
);

router.get(
    "/:id/download",
    authMiddleware,
    downloadLimiter,
    downloadFile
);

export default router;
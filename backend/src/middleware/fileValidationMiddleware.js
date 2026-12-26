
import { fileTypeFromFile } from "file-type";
import fs from "fs/promises";
import path from "path";

const allowedExtensions = {
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg"
};

const validateFileContent = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "No file uploaded"
            });
        }

        const extension = path.extname(req.file.originalname).toLowerCase();

        const detectedType = await fileTypeFromFile(req.file.path);

        const expectedMime = allowedExtensions[extension];

        if (
            !expectedMime ||
            !detectedType ||
            detectedType.mime !== expectedMime
        ) {
            await fs.unlink(req.file.path);

            return res.status(400).json({
                message: "File content does not match the allowed file type"
            });
        }

        next();

    } catch (error) {
        console.error("File validation error:", error);

        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => {});
        }

        return res.status(500).json({
            message: "File validation failed"
        });
    }
};

export default validateFileContent;

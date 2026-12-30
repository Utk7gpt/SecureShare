
import fs from "fs/promises";
import path from "path";
import File from "../models/File.js";

const recoverQuarantinedFiles = async () => {
    const uploadDir = path.join(process.cwd(), "uploads");
    const quarantineDir = path.join(process.cwd(), "quarantine");

    await fs.mkdir(uploadDir, { recursive: true });
    await fs.mkdir(quarantineDir, { recursive: true });

    const quarantinedFiles = await fs.readdir(quarantineDir);

    for (const filename of quarantinedFiles) {
        const quarantinePath = path.join(quarantineDir, filename);
        const uploadPath = path.join(uploadDir, filename);

        try {
            const fileExistsInDatabase = await File.exists({
                storedName: filename
            });


            if (fileExistsInDatabase) {
                try {
                    await fs.access(uploadPath);

                    console.error(
                        "Recovery conflict: upload file already exists:",
                        filename
                    );

                    continue;
                } catch (error) {
                    if (error.code !== "ENOENT") {
                        throw error;
                    }
                }

                await fs.rename(quarantinePath, uploadPath);

                console.log("Recovered file:", filename);

            } else {
                await fs.unlink(quarantinePath);

                console.log("Removed orphaned file:", filename);
            }

        } catch (error) {
            console.error(
                `Recovery failed for ${filename}:`,
                error.message
            );
        }
    }

    console.log("Quarantine recovery completed");
};

export default recoverQuarantinedFiles;


import fs from "fs";
import path from "path";
import File from "../models/File.js";

const recoverQuarantinedFiles = async () => {
    const uploadDir = path.join(process.cwd(), "uploads");
    const quarantineDir = path.join(process.cwd(), "quarantine");

    fs.mkdirSync(uploadDir, { recursive: true });
    fs.mkdirSync(quarantineDir, { recursive: true });

    const quarantinedFiles = await fs.promises.readdir(quarantineDir);

    for (const filename of quarantinedFiles) {
        const quarantinePath = path.join(quarantineDir, filename);
        const uploadPath = path.join(uploadDir, filename);

        const fileExistsInDatabase = await File.exists({
            storedName: filename
        });

        if (fileExistsInDatabase) {
            await fs.promises.rename(quarantinePath, uploadPath);
            console.log("Recovered file:", filename);
        } else {
            await fs.promises.unlink(quarantinePath);
            console.log("Removed orphaned file:", filename);
        }
    }

    console.log("Quarantine recovery completed");
};

export default recoverQuarantinedFiles;

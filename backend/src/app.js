import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import shareRoutes from "./routes/shareRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import helmet from "helmet";
import dotenv from "dotenv";
import validateEnv from "./config/validateEnv.js";
import recoverQuarantinedFiles from "./utils/recoverQuarantinedFiles.js";
import auditRoutes from "./routes/auditRoutes.js";
dotenv.config();
validateEnv();

const app = express();
console.log("Running app.js from:", process.cwd());

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/shares", shareRoutes);
app.use("/api/audit", auditRoutes);
app.get("/api/audit/direct-test", (req, res) => {
    res.json({
        message: "Direct audit route is working"
    });
});
app.get("/", (req, res) => {
    res.send("Welcome to SecureShare API");
});
app.use(errorMiddleware);
;
const startServer = async () => {
    try {
        await connectDB();

        // Recover interrupted file deletions
        await recoverQuarantinedFiles();

        app.listen(process.env.PORT || 5000, () => {
            console.log("SecureShare server running");
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

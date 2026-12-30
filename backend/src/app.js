
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import validateEnv from "./config/validateEnv.js";
import recoverQuarantinedFiles from "./utils/recoverQuarantinedFiles.js";

import authRoutes from "./routes/authRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import shareRoutes from "./routes/shareRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";

import errorMiddleware from "./middleware/errorMiddleware.js";

dotenv.config();
validateEnv();

const app = express();

app.use(helmet());

app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({
    limit: "100kb"
}));

app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/shares", shareRoutes);
app.use("/api/audit", auditRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to SecureShare API");
});

app.use(errorMiddleware);

const startServer = async () => {
    try {
        await connectDB();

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

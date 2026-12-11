import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import syllabusRoutes from "./routes/syllabusRoutes.js";
import studyPlanRoutes from "./routes/studyPlanRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import startReminderScheduler from "./services/reminderScheduler.js";
import quizRoutes from "./routes/quizRoutes.js";
dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

app.use("/api/users", authRoutes);
app.use("/api/syllabi", syllabusRoutes);
app.use("/api/study-plans", studyPlanRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/quizzes", quizRoutes);
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SyllabusAI Backend is running"
    });
});


const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on ${PORT}`);

            // Start reminder scheduler after DB connection
            startReminderScheduler();
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

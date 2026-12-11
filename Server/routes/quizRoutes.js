
import express from "express";

import {
    generateQuiz,
    getMyQuizzes,
    getQuizById,
    submitQuiz
} from "../controllers/quizController.js";

import protect from "../middleware/authMiddleware.js";
import { getQuizAnalytics } from "../controllers/quizAnalyticsController.js";
import { getQuizAIInsights } from "../controllers/quizAnalyticsController.js";

const router = express.Router();

// All quiz routes require authentication
router.use(protect);

// Generate a new quiz
router.post("/generate", generateQuiz);

// Get all quizzes of logged-in user
router.get("/", getMyQuizzes);
// Get quiz analytics
router.get("/analytics", getQuizAnalytics);
router.get("/ai-insights", getQuizAIInsights);
router.get("/:id", getQuizById);

// Submit quiz and calculate score
router.post("/:id/submit", submitQuiz);

export default router;

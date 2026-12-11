
import express from "express";

import {
    generateQuiz,
    getMyQuizzes,
    getQuizById,
    submitQuiz
} from "../controllers/quizController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All quiz routes require authentication
router.use(protect);

// Generate a new quiz
router.post("/generate", generateQuiz);

// Get all quizzes of logged-in user
router.get("/", getMyQuizzes);

router.get("/:id", getQuizById);

// Submit quiz and calculate score
router.post("/:id/submit", submitQuiz);

export default router;

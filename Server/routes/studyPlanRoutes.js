
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    createStudyPlan,
    getMyStudyPlans,
    getStudyPlanById,
    addStudyTask,
    updateTaskStatus,
    getStudyPlanAnalytics,
    deleteStudyPlan
} from "../controllers/studyPlanController.js";

const router = express.Router();

router.post("/", protect, createStudyPlan);

router.get("/", protect, getMyStudyPlans);

router.get("/analytics", protect, getStudyPlanAnalytics);

router.get("/:id", protect, getStudyPlanById);

router.post("/:id/tasks", protect, addStudyTask);

router.patch("/:id/tasks/:taskId", protect, updateTaskStatus);

router.delete("/:id", protect, deleteStudyPlan);

export default router;

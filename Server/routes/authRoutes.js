
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
    syncUser,
    getMe
} from "../controllers/authController.js";

const router = express.Router();

router.post("/sync", protect, syncUser);

router.get("/me", protect, getMe);

export default router;

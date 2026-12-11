
import express from "express";
import  protect  from "../middleware/authMiddleware.js";
import upload from "../config/multer.js";

import {
    createSyllabus,
    getMySyllabi,
    getSyllabusById,
    deleteSyllabus
} from "../controllers/syllabusController.js";

const router = express.Router();

router.post("/", protect, upload.single("file"), createSyllabus);

router.get("/", protect, getMySyllabi);

router.get("/:id", protect, getSyllabusById);

router.delete("/:id", protect, deleteSyllabus);

export default router;

import Syllabus from "../models/Syllabus.js";
import { extractText } from "../utils/extractText.js";
import generateSyllabusBreakdown from "../services/geminiService.js";

import mongoose from "mongoose";

// Get all syllabi belonging to the logged-in user
export const getMySyllabi = async (req, res) => {
    try {
        const syllabi = await Syllabus.find({
            userId: req.user.uid
        })
        .select("-rawText")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: syllabi.length,
            syllabi
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch syllabi."
        });
    }
};

// Get a single syllabus
export const getSyllabusById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid syllabus ID."
            });
        }

        const syllabus = await Syllabus.findOne({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!syllabus) {
            return res.status(404).json({
                success: false,
                message: "Syllabus not found."
            });
        }

        res.status(200).json({
            success: true,
            syllabus
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch syllabus."
        });
    }
};

// Delete a syllabus
export const deleteSyllabus = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid syllabus ID."
            });
        }

        const syllabus = await Syllabus.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.uid
        });

        if (!syllabus) {
            return res.status(404).json({
                success: false,
                message: "Syllabus not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Syllabus deleted successfully."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete syllabus."
        });
    }
};

export const createSyllabus = async (req, res) => {
    try {
        const { title, manualText } = req.body;

        let rawText = "";
        let inputType = "manual";
        let originalFileName = "";

        if (req.file) {
            rawText = await extractText(req.file);
            originalFileName = req.file.originalname;

            inputType = req.file.originalname
                .split(".")
                .pop()
                .toLowerCase();
        } else if (manualText?.trim()) {
            rawText = manualText.trim();
        } else {
            return res.status(400).json({
                success: false,
                message: "Please upload a file or enter syllabus text."
            });
        }

        const syllabus = await Syllabus.create({
            userId: req.user.uid,
            title: title?.trim() || originalFileName || "Untitled Syllabus",
            originalFileName,
            inputType,
            rawText,
            status: "processing"
        });

        try {
            const breakdown = await generateSyllabusBreakdown(rawText);

            syllabus.breakdown = breakdown;
            syllabus.status = "completed";

            await syllabus.save();

            return res.status(201).json({
                success: true,
                message: "Syllabus analyzed successfully!",
                syllabus
            });

        } catch (aiError) {
            syllabus.status = "failed";
            await syllabus.save();

            throw aiError;
        }

    } catch (error) {
        console.error("Syllabus processing error:", error);

        return res.status(500).json({
            success: false,
            message: "Syllabus processing failed.",
            error: error.message
        });
    }
};

import mongoose from "mongoose";

const syllabusSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true,
        index: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    originalFileName: {
        type: String,
        default: ""
    },

    inputType: {
        type: String,
        enum: ["pdf", "docx", "manual"],
        required: true
    },

    rawText: {
        type: String,
        required: true
    },

    breakdown: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },

    status: {
        type: String,
        enum: ["uploaded", "processing", "completed", "failed"],
        default: "uploaded"
    }

}, {
    timestamps: true
});

const Syllabus = mongoose.model("Syllabus", syllabusSchema);

export default Syllabus;

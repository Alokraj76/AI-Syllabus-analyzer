
import mongoose from "mongoose";

const studyTaskSchema = new mongoose.Schema({
    unitName: {
        type: String,
        required: true
    },

    topicName: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    estimatedHours: {
        type: Number,
        default: 1,
        min: 0
    },

    difficulty: {
        type: String,
        enum: ["Easy", "Medium", "Hard"],
        default: "Medium"
    },

    status: {
        type: String,
        enum: ["pending", "completed"],
        default: "pending"
    },

    source: {
        type: String,
        enum: ["ai", "manual"],
        default: "ai"
    }
});

const studyPlanSchema = new mongoose.Schema({

    userId: {
        type: String,
        required: true,
        index: true
    },

    syllabusId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Syllabus",
        required: true
    },

    title: {
        type: String,
        required: true
    },

    dailyStudyHours: {
        type: Number,
        default: 3
    },

    planningMethod: {
        type: String,
        enum: ["ai", "manual", "both"],
        default: "both"
    },

    startDate: {
        type: Date,
        required: true
    },

    tasks: [studyTaskSchema]

}, {
    timestamps: true
});

const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);

export default StudyPlan;

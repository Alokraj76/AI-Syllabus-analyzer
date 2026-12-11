
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: true
    },

    options: {
        type: [String],
        required: true,
        validate: {
            validator: (options) => options.length === 4,
            message: "Each question must have exactly 4 options."
        }
    },

    correctAnswer: {
        type: String,
        required: true
    },

    explanation: {
        type: String,
        default: ""
    }
});

const quizSchema = new mongoose.Schema(
    {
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

        topic: {
            type: String,
            default: "General"
        },

        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Medium"
        },

        questions: {
            type: [questionSchema],
            default: []
        },

        totalQuestions: {
            type: Number,
            default: 0
        },

        score: {
            type: Number,
            default: 0
        },

        attempted: {
            type: Boolean,
            default: false
        },

        completedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;

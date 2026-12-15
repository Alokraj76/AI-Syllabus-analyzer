
import mongoose from "mongoose";
import Quiz from "../models/Quiz.js";
import Syllabus from "../models/Syllabus.js";
import generateQuizQuestions from "../services/quizService.js";

// Generate a new quiz

export const generateQuiz = async (req, res) => {
    try {
        const {
            syllabusId,
            topic = "General",
            difficulty = "Medium",
            questionCount = 10,
            selectedUnitIndex = "all"
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(syllabusId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid syllabus ID."
            });
        }

        const count = Number(questionCount);

        if (!Number.isInteger(count) || count < 5 || count > 20) {
            return res.status(400).json({
                success: false,
                message: "Question count must be between 5 and 20."
            });
        }

        if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
            return res.status(400).json({
                success: false,
                message: "Invalid difficulty level."
            });
        }

        const syllabus = await Syllabus.findOne({
            _id: syllabusId,
            userId: req.user.uid,
            status: "completed"
        });

        if (!syllabus) {
            return res.status(404).json({
                success: false,
                message: "Syllabus not found or not analyzed yet."
            });
        }

        const units = syllabus.breakdown?.units || [];

        let syllabusContent;
        let unitName = "All Units";

        if (selectedUnitIndex === "all") {
            syllabusContent = syllabus.rawText;
        } else {
            const index = Number(selectedUnitIndex);

            if (
                !Number.isInteger(index) ||
                index < 0 ||
                index >= units.length
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid unit selection."
                });
            }

            const selectedUnit = units[index];

            if (
                !selectedUnit ||
                !Array.isArray(selectedUnit.topics) ||
                selectedUnit.topics.length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Selected unit has no analyzed topics."
                });
            }

            unitName = selectedUnit.unitName || `Unit ${index + 1}`;

            // Send only the selected unit to Gemini
            syllabusContent = JSON.stringify(selectedUnit);
        }

        const cleanTopic = String(topic || "General").trim() || "General";

        const questions = await generateQuizQuestions({
            syllabusText: syllabusContent,
            topic: cleanTopic,
            unitName,
            difficulty,
            questionCount: count
        });

        const quizTitle =
            unitName === "All Units"
                ? `${syllabus.title} - ${cleanTopic} Quiz`
                : `${syllabus.title} - ${unitName} - ${cleanTopic} Quiz`;

        const quiz = await Quiz.create({
            userId: req.user.uid,
            syllabusId: syllabus._id,
            title: quizTitle,
            topic: cleanTopic,
            difficulty,
            questions,
            totalQuestions: questions.length
        });

        const safeQuestions = quiz.questions.map((question, index) => ({
            _id: question._id,
            question: question.question,
            options: question.options,
            questionNumber: index + 1
        }));

        return res.status(201).json({
            success: true,
            message: "Quiz generated successfully!",
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                topic: quiz.topic,
                difficulty: quiz.difficulty,
                totalQuestions: quiz.totalQuestions,
                questions: safeQuestions
            }
        });

    } catch (error) {
        console.error("Generate quiz error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate quiz. Please try again."
        });
    }
};


// Get all quizzes of logged-in user
export const getMyQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find({
            userId: req.user.uid
        })
        .select("-questions.correctAnswer -questions.explanation")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            quizzes
        });

    } catch (error) {
        console.error("Get quizzes error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quizzes."
        });
    }
};

// Submit quiz and calculate score
export const submitQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { answers } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: "Answers must be an array."
            });
        }

        const quiz = await Quiz.findOne({
            _id: id,
            userId: req.user.uid
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (quiz.attempted) {
            return res.status(400).json({
                success: false,
                message: "This quiz has already been submitted."
            });
        }

        if (answers.length !== quiz.questions.length) {
            return res.status(400).json({
                success: false,
                message: "Please answer every question before submitting."
            });
        }

        const answerMap = new Map();

        for (const answer of answers) {
            if (
                !answer.questionId ||
                typeof answer.selectedAnswer !== "string" ||
                answerMap.has(answer.questionId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or duplicate answers."
                });
            }

            answerMap.set(answer.questionId, answer.selectedAnswer);
        }

        let score = 0;

        const results = quiz.questions.map((question, index) => {
            const selectedAnswer = answerMap.get(
                question._id.toString()
            );

            if (
                selectedAnswer === undefined ||
                !question.options.includes(selectedAnswer)
            ) {
                throw new Error("Invalid or missing answer.");
            }

            const isCorrect =
                selectedAnswer === question.correctAnswer;

            if (isCorrect) {
                score++;
            }

            return {
                questionNumber: index + 1,
                question: question.question,
                selectedAnswer,
                correctAnswer: question.correctAnswer,
                isCorrect,
                explanation: question.explanation
            };
        });

        quiz.score = score;
        quiz.attempted = true;
        quiz.completedAt = new Date();

        await quiz.save();

        return res.status(200).json({
            success: true,
            message: "Quiz submitted successfully!",
            result: {
                quizId: quiz._id,
                totalQuestions: quiz.totalQuestions,
                score,
                incorrectAnswers: quiz.totalQuestions - score,
                percentage: Math.round(
                    (score / quiz.totalQuestions) * 100
                ),
                results
            }
        });

    } catch (error) {
        console.error("Submit quiz error:", error);

        return res.status(400).json({
            success: false,
            message: "Failed to submit quiz. Please check your answers."
        });
    }
};

// Get a single quiz for attempting
export const getQuizById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid quiz ID."
            });
        }

        const quiz = await Quiz.findOne({
            _id: id,
            userId: req.user.uid
        });

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found."
            });
        }

        if (quiz.attempted) {
            return res.status(400).json({
                success: false,
                message: "This quiz has already been attempted."
            });
        }

        const safeQuestions = quiz.questions.map((question, index) => ({
            _id: question._id,
            question: question.question,
            options: question.options,
            questionNumber: index + 1
        }));

        return res.status(200).json({
            success: true,
            quiz: {
                _id: quiz._id,
                title: quiz.title,
                topic: quiz.topic,
                difficulty: quiz.difficulty,
                totalQuestions: quiz.totalQuestions,
                questions: safeQuestions
            }
        });

    } catch (error) {
        console.error("Get quiz error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch quiz."
        });
    }
};

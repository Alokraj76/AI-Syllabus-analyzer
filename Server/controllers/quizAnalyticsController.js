
import Quiz from "../models/Quiz.js";
import generateQuizInsights from "../services/quizAnalyticsService.js";

export const getQuizAnalytics = async (req, res) => {
    try {
        const userId = req.user.uid;

        const quizzes = await Quiz.find({
            userId,
            attempted: true
        }).sort({ completedAt: -1 });

        const totalQuizzes = await Quiz.countDocuments({ userId });
        const attemptedQuizzes = quizzes.length;

        if (attemptedQuizzes === 0) {
            return res.status(200).json({
                success: true,
                analytics: {
                    totalQuizzes,
                    attemptedQuizzes,
                    averageScore: 0,
                    totalQuestions: 0,
                    totalCorrectAnswers: 0,
                    topicPerformance: [],
                    strongTopics: [],
                    weakTopics: []
                }
            });
        }

        let totalPercentage = 0;
        let totalQuestions = 0;
        let totalCorrectAnswers = 0;

        const topicMap = {};

        quizzes.forEach((quiz) => {
            const percentage = quiz.totalQuestions > 0
                ? (quiz.score / quiz.totalQuestions) * 100
                : 0;

            totalPercentage += percentage;
            totalQuestions += quiz.totalQuestions;
            totalCorrectAnswers += quiz.score;

            const topic = quiz.topic || "General";

            if (!topicMap[topic]) {
                topicMap[topic] = {
                    topic,
                    totalQuizzes: 0,
                    totalQuestions: 0,
                    correctAnswers: 0
                };
            }

            topicMap[topic].totalQuizzes++;
            topicMap[topic].totalQuestions += quiz.totalQuestions;
            topicMap[topic].correctAnswers += quiz.score;
        });

        const topicPerformance = Object.values(topicMap).map((item) => ({
            ...item,
            percentage: item.totalQuestions > 0
                ? Math.round(
                    (item.correctAnswers / item.totalQuestions) * 100
                )
                : 0
        }));

        const strongTopics = topicPerformance.filter(
            (item) => item.percentage >= 75
        );

        const weakTopics = topicPerformance.filter(
            (item) => item.percentage < 50
        );

        return res.status(200).json({
            success: true,
            analytics: {
                totalQuizzes,
                attemptedQuizzes,
                averageScore: Math.round(
                    totalPercentage / attemptedQuizzes
                ),
                totalQuestions,
                totalCorrectAnswers,
                topicPerformance,
                strongTopics,
                weakTopics
            }
        });

    } catch (error) {
        console.error("Quiz analytics error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate quiz analytics."
        });
    }
};

export const getQuizAIInsights = async (req, res) => {
    try {
        const userId = req.user.uid;

        const quizzes = await Quiz.find({
            userId,
            attempted: true
        }).sort({ completedAt: -1 });

        if (quizzes.length === 0) {
            return res.status(200).json({
                success: true,
                message: "Attempt some quizzes to unlock AI insights.",
                insights: null
            });
        }

        let totalPercentage = 0;
        let totalQuestions = 0;
        let totalCorrectAnswers = 0;

        const topicMap = {};

        quizzes.forEach((quiz) => {
            const percentage = quiz.totalQuestions > 0
                ? (quiz.score / quiz.totalQuestions) * 100
                : 0;

            totalPercentage += percentage;
            totalQuestions += quiz.totalQuestions;
            totalCorrectAnswers += quiz.score;

            const topic = quiz.topic || "General";

            if (!topicMap[topic]) {
                topicMap[topic] = {
                    topic,
                    totalQuizzes: 0,
                    totalQuestions: 0,
                    correctAnswers: 0
                };
            }

            topicMap[topic].totalQuizzes++;
            topicMap[topic].totalQuestions += quiz.totalQuestions;
            topicMap[topic].correctAnswers += quiz.score;
        });

        const topicPerformance = Object.values(topicMap).map((item) => ({
            ...item,
            percentage: item.totalQuestions > 0
                ? Math.round(
                    (item.correctAnswers / item.totalQuestions) * 100
                )
                : 0
        }));

        const analytics = {
            attemptedQuizzes: quizzes.length,
            averageScore: Math.round(
                totalPercentage / quizzes.length
            ),
            totalQuestions,
            totalCorrectAnswers,
            topicPerformance,
            strongTopics: topicPerformance.filter(
                (item) => item.percentage >= 75
            ),
            weakTopics: topicPerformance.filter(
                (item) => item.percentage < 50
            )
        };

        // Generate personalized insights using Gemini
        const insights = await generateQuizInsights(analytics);

        return res.status(200).json({
            success: true,
            message: "AI insights generated successfully!",
            insights
        });

    } catch (error) {
        console.error("AI quiz insights error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to generate AI insights. Please try again."
        });
    }
};

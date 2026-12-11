
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api";

const QuizAnalytics = () => {
    const navigate = useNavigate();

    const [analytics, setAnalytics] = useState(null);
    const [insights, setInsights] = useState(null);

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");
    const [aiMessage, setAiMessage] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(
                    `${API_URL}/quizzes/analytics`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load analytics."
                    );
                }

                setAnalytics(data.analytics);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    // Generate Gemini AI insights
    const handleGenerateInsights = async () => {
        try {
            setError("");
            setAiMessage("");
            setGenerating(true);

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please login first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(
                `${API_URL}/quizzes/ai-insights`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to generate AI insights."
                );
            }

            setInsights(data.insights);
            setAiMessage(data.message || "");

        } catch (err) {
            setError(err.message);
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading quiz analytics...
            </div>
        );
    }

    if (error && !analytics) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
                <p className="text-red-400 mb-5">{error}</p>
                <button
                    onClick={() => navigate("/dashboard")}
                    className="bg-indigo-600 px-6 py-3 rounded-xl"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const hasAttempts = analytics?.attemptedQuizzes > 0;

    const stats = [
        {
            title: "Total Quizzes",
            value: analytics?.totalQuizzes ?? 0,
            description: "Generated quizzes"
        },
        {
            title: "Attempted Quizzes",
            value: analytics?.attemptedQuizzes ?? 0,
            description: "Completed attempts"
        },
        {
            title: "Average Score",
            value: `${analytics?.averageScore ?? 0}%`,
            description: "Average quiz performance"
        },
        {
            title: "Correct Answers",
            value: analytics?.totalCorrectAnswers ?? 0,
            description: `Out of ${analytics?.totalQuestions ?? 0} questions`
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
            <div className="max-w-7xl mx-auto">

                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to Dashboard
                </button>

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between gap-5 mb-10">
                    <div>
                        <p className="text-indigo-400 font-medium mb-2">
                            AI POWERED LEARNING
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold mb-3">
                            Quiz Analytics
                        </h1>

                        <p className="text-slate-400">
                            Understand your performance and improve your learning.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/my-quizzes")}
                        className="h-fit bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-xl"
                    >
                        View My Quizzes →
                    </button>
                </div>

                {/* Statistics */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                        >
                            <p className="text-slate-400 text-sm">
                                {stat.title}
                            </p>

                            <h2 className="text-3xl font-bold mt-4 text-indigo-400">
                                {stat.value}
                            </h2>

                            <p className="text-slate-500 text-sm mt-2">
                                {stat.description}
                            </p>
                        </div>
                    ))}
                </section>

                {!hasAttempts ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                        <h2 className="text-xl font-bold mb-3">
                            No quiz attempts yet
                        </h2>

                        <p className="text-slate-400 mb-6">
                            Attempt a quiz to unlock your performance analytics and AI insights.
                        </p>

                        <button
                            onClick={() => navigate("/quiz-generator")}
                            className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl"
                        >
                            Generate Your First Quiz
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Topic performance */}
                        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-8">
                            <h2 className="text-xl font-bold mb-6">
                                Topic-wise Performance
                            </h2>

                            {analytics.topicPerformance.map((item) => (
                                <div key={item.topic} className="mb-6 last:mb-0">
                                    <div className="flex justify-between gap-3 mb-2">
                                        <span className="font-medium">
                                            {item.topic}
                                        </span>

                                        <span className="text-indigo-400 font-semibold">
                                            {item.percentage}%
                                        </span>
                                    </div>

                                    <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                                        <div
                                            className="bg-indigo-500 h-full rounded-full transition-all"
                                            style={{
                                                width: `${item.percentage}%`
                                            }}
                                        />
                                    </div>

                                    <p className="text-xs text-slate-500 mt-2">
                                        {item.correctAnswers} correct out of {item.totalQuestions} questions
                                    </p>
                                </div>
                            ))}
                        </section>

                        {/* Strong and weak topics */}
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                                <h2 className="text-xl font-bold text-green-400 mb-5">
                                    Strong Topics
                                </h2>

                                {analytics.strongTopics.length > 0 ? (
                                    analytics.strongTopics.map((item) => (
                                        <div
                                            key={item.topic}
                                            className="flex justify-between items-center bg-slate-950 p-4 rounded-xl mb-3"
                                        >
                                            <span>{item.topic}</span>
                                            <span className="text-green-400 font-semibold">
                                                {item.percentage}%
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-slate-400">
                                        Keep practicing to identify your strong topics.
                                    </p>
                                )}
                            </div>

                            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                                <h2 className="text-xl font-bold text-red-400 mb-5">
                                    Topics to Improve
                                </h2>

                                {analytics.weakTopics.length > 0 ? (
                                    analytics.weakTopics.map((item) => (
                                        <div
                                            key={item.topic}
                                            className="flex justify-between items-center bg-slate-950 p-4 rounded-xl mb-3"
                                        >
                                            <span>{item.topic}</span>
                                            <span className="text-red-400 font-semibold">
                                                {item.percentage}%
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-slate-400">
                                        No weak topics identified below 50%.
                                    </p>
                                )}
                            </div>

                        </section>

                        {/* AI Insights */}
                        <section className="bg-gradient-to-br from-indigo-950 to-slate-900 border border-indigo-800/50 rounded-2xl p-6 md:p-8">

                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-3xl">✨</span>

                                <div>
                                    <h2 className="text-2xl font-bold">
                                        Gemini AI Learning Insights
                                    </h2>

                                    <p className="text-indigo-300 text-sm">
                                        Personalized analysis of your quiz performance
                                    </p>
                                </div>
                            </div>

                            <p className="text-slate-300 mb-6">
                                Let Gemini analyze your performance and create a personalized improvement plan.
                            </p>

                            <button
                                onClick={handleGenerateInsights}
                                disabled={generating}
                                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-6 py-3 rounded-xl font-semibold mb-6"
                            >
                                {generating
                                    ? "Analyzing Your Performance..."
                                    : insights
                                        ? "Regenerate AI Insights"
                                        : "Generate AI Insights ✨"}
                            </button>

                            {aiMessage && (
                                <p className="text-green-400 text-sm mb-4">
                                    {aiMessage}
                                </p>
                            )}

                            {error && (
                                <p className="text-red-400 text-sm mb-4">
                                    {error}
                                </p>
                            )}

                            {insights && (
                                <div className="space-y-6">

                                    <div className="bg-slate-950/70 rounded-xl p-5">
                                        <h3 className="font-bold text-indigo-300 mb-3">
                                            Overall Feedback
                                        </h3>

                                        <p className="text-slate-300">
                                            {insights.overallFeedback}
                                        </p>

                                        <p className="mt-4 text-sm">
                                            Performance Level:{" "}
                                            <span className="text-indigo-400 font-bold">
                                                {insights.performanceLevel}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                        <div className="bg-slate-950/70 rounded-xl p-5">
                                            <h3 className="text-green-400 font-bold mb-3">
                                                Strong Areas
                                            </h3>

                                            {insights.strongAreas.map((area, index) => (
                                                <p key={index} className="text-slate-300 mb-2">
                                                    ✓ {area}
                                                </p>
                                            ))}
                                        </div>

                                        <div className="bg-slate-950/70 rounded-xl p-5">
                                            <h3 className="text-red-400 font-bold mb-3">
                                                Areas to Improve
                                            </h3>

                                            {insights.weakAreas.map((area, index) => (
                                                <p key={index} className="text-slate-300 mb-2">
                                                    • {area}
                                                </p>
                                            ))}
                                        </div>

                                    </div>

                                    <div className="bg-slate-950/70 rounded-xl p-5">
                                        <h3 className="font-bold text-indigo-300 mb-4">
                                            Personalized Recommendations
                                        </h3>

                                        {insights.recommendations.map((item, index) => (
                                            <p key={index} className="text-slate-300 mb-3">
                                                {index + 1}. {item}
                                            </p>
                                        ))}
                                    </div>

                                    <div className="bg-slate-950/70 rounded-xl p-5">
                                        <h3 className="font-bold text-indigo-300 mb-5">
                                            Three-Day Improvement Plan
                                        </h3>

                                        <div className="space-y-4">
                                            {insights.improvementPlan.map((item) => (
                                                <div
                                                    key={item.day}
                                                    className="flex gap-4 items-start"
                                                >
                                                    <div className="bg-indigo-600 rounded-lg px-3 py-2 text-sm font-bold">
                                                        Day {item.day}
                                                    </div>

                                                    <p className="text-slate-300 pt-2">
                                                        {item.task}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                </div>
                            )}
                        </section>
                    </>
                )}

            </div>
        </div>
    );
};

export default QuizAnalytics;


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
            <div className="min-h-screen ambient-background flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin mb-5" />
                <p className="text-emerald-300 font-medium animate-pulse">
                    Analyzing your learning performance...
                </p>
            </div>
        );
    }

    if (error && !analytics) {
        return (
            <div className="min-h-screen ambient-background text-white flex flex-col items-center justify-center p-6">
                <div className="glass-panel rounded-2xl p-8 text-center max-w-md w-full">
                    <div className="text-4xl mb-4">⚠️</div>
                    <p className="text-red-300 mb-6">{error}</p>
                    <button
                        onClick={() => navigate("/dashboard")}
                        className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-3 rounded-xl"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const hasAttempts = analytics?.attemptedQuizzes > 0;

    const stats = [
        {
            title: "Total Quizzes",
            value: analytics?.totalQuizzes ?? 0,
            description: "Generated quizzes",
            icon: "📚"
        },
        {
            title: "Attempted Quizzes",
            value: analytics?.attemptedQuizzes ?? 0,
            description: "Completed attempts",
            icon: "✓"
        },
        {
            title: "Average Score",
            value: `${analytics?.averageScore ?? 0}%`,
            description: "Average quiz performance",
            icon: "🎯"
        },
        {
            title: "Correct Answers",
            value: analytics?.totalCorrectAnswers ?? 0,
            description: `Out of ${analytics?.totalQuestions ?? 0} questions`,
            icon: "✨"
        }
    ];

    const getPerformanceColor = (percentage) => {
        if (percentage >= 75) return "text-emerald-300";
        if (percentage >= 50) return "text-amber-300";
        return "text-red-300";
    };

    const getProgressColor = (percentage) => {
        if (percentage >= 75) return "from-emerald-500 to-emerald-300";
        if (percentage >= 50) return "from-amber-500 to-amber-300";
        return "from-red-500 to-red-300";
    };

    return (
        <div className="min-h-screen ambient-background text-white px-4 py-6 md:px-8 md:py-10">

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="mb-10 animate-fade-in">

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-sm text-slate-400 hover:text-emerald-300 transition mb-7 flex items-center gap-2"
                    >
                        ← Back to Dashboard
                    </button>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-2xl">
                                    📊
                                </div>

                                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-400">
                                    AI Powered Learning
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                                Quiz <span className="gradient-text">Analytics</span>
                            </h1>

                            <p className="text-slate-400 mt-3 max-w-xl">
                                Understand your performance, discover your strengths,
                                and identify areas where you can improve.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/my-quizzes")}
                            className="h-fit border border-emerald-400/30 text-emerald-300 hover:bg-emerald-400/10 px-5 py-3 rounded-xl transition"
                        >
                            View My Quizzes →
                        </button>

                    </div>
                </div>

                {/* Statistics */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">

                    {stats.map((stat, index) => (
                        <div
                            key={stat.title}
                            style={{ animationDelay: `${index * 100}ms` }}
                            className="glass-panel rounded-2xl p-6 hover:border-emerald-400/30 hover:-translate-y-1 transition-all duration-300 animate-slide-up"
                        >
                            <div className="flex justify-between items-center mb-5">
                                <p className="text-slate-400 text-sm">
                                    {stat.title}
                                </p>
                                <span className="text-xl">{stat.icon}</span>
                            </div>

                            <h2 className="text-3xl font-bold text-emerald-300">
                                {stat.value}
                            </h2>

                            <p className="text-slate-500 text-sm mt-2">
                                {stat.description}
                            </p>
                        </div>
                    ))}

                </section>

                {!hasAttempts ? (

                    <div className="glass-panel rounded-3xl p-10 md:p-16 text-center animate-fade-in">

                        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-4xl mb-6">
                            🎯
                        </div>

                        <h2 className="text-2xl font-bold mb-3">
                            No Quiz Attempts Yet
                        </h2>

                        <p className="text-slate-400 max-w-md mx-auto mb-8">
                            Attempt your first quiz to unlock your performance
                            analytics, topic insights, and personalized AI recommendations.
                        </p>

                        <button
                            onClick={() => navigate("/quiz-generator")}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-7 py-3 rounded-xl transition hover:-translate-y-1"
                        >
                            Generate Your First Quiz →
                        </button>

                    </div>

                ) : (

                    <div className="space-y-8">

                        {/* Topic Performance */}
                        <section className="glass-panel rounded-3xl p-6 md:p-8 animate-slide-up">

                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center text-xl">
                                    📈
                                </div>

                                <h2 className="text-xl font-bold">
                                    Topic-wise Performance
                                </h2>
                            </div>

                            <p className="text-sm text-slate-400 mb-8">
                                Track how well you are performing in different topics.
                            </p>

                            <div className="space-y-7">

                                {(analytics.topicPerformance || []).map((item) => (
                                    <div key={item.topic}>

                                        <div className="flex justify-between items-center gap-3 mb-3">
                                            <span className="font-medium text-slate-200">
                                                {item.topic}
                                            </span>

                                            <span className={`font-bold ${getPerformanceColor(item.percentage)}`}>
                                                {item.percentage}%
                                            </span>
                                        </div>

                                        <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full bg-gradient-to-r ${getProgressColor(item.percentage)} transition-all duration-700`}
                                                style={{
                                                    width: `${Math.min(100, Math.max(0, item.percentage))}%`
                                                }}
                                            />
                                        </div>

                                        <p className="text-xs text-slate-500 mt-2">
                                            {item.correctAnswers} correct out of {item.totalQuestions} questions
                                        </p>

                                    </div>
                                ))}

                                {(!analytics.topicPerformance ||
                                    analytics.topicPerformance.length === 0) && (
                                    <p className="text-slate-400 text-sm">
                                        Topic performance data is not available yet.
                                    </p>
                                )}

                            </div>

                        </section>

                        {/* Strong and Weak Topics */}
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Strong Topics */}
                            <div className="glass-panel rounded-2xl p-6">

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                        💪
                                    </div>

                                    <h2 className="text-xl font-bold text-emerald-300">
                                        Strong Topics
                                    </h2>
                                </div>

                                {(analytics.strongTopics || []).length > 0 ? (
                                    analytics.strongTopics.map((item) => (
                                        <div
                                            key={item.topic}
                                            className="flex justify-between items-center gap-3 bg-[#101714] border border-emerald-400/10 p-4 rounded-xl mb-3 last:mb-0 hover:border-emerald-400/30 transition"
                                        >
                                            <span className="text-slate-200">
                                                {item.topic}
                                            </span>

                                            <span className="text-emerald-300 font-bold">
                                                {item.percentage}%
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-slate-400 text-sm">
                                        Keep practicing to identify your strong topics.
                                    </p>
                                )}

                            </div>

                            {/* Weak Topics */}
                            <div className="glass-panel rounded-2xl p-6">

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-amber-400/10 flex items-center justify-center">
                                        🎯
                                    </div>

                                    <h2 className="text-xl font-bold text-amber-300">
                                        Topics to Improve
                                    </h2>
                                </div>

                                {(analytics.weakTopics || []).length > 0 ? (
                                    analytics.weakTopics.map((item) => (
                                        <div
                                            key={item.topic}
                                            className="flex justify-between items-center gap-3 bg-[#101714] border border-amber-400/10 p-4 rounded-xl mb-3 last:mb-0 hover:border-amber-400/30 transition"
                                        >
                                            <span className="text-slate-200">
                                                {item.topic}
                                            </span>

                                            <span className="text-amber-300 font-bold">
                                                {item.percentage}%
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-slate-400 text-sm">
                                        No weak topics identified below 50%.
                                    </p>
                                )}

                            </div>

                        </section>

                        {/* Gemini AI Insights */}
                        <section className="rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-950/60 via-[#18231E] to-[#101714] p-6 md:p-8 shadow-xl shadow-emerald-950/20">

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6">

                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-3xl">
                                        ✨
                                    </div>

                                    <div>
                                        <h2 className="text-xl md:text-2xl font-bold">
                                            Gemini AI Learning Insights
                                        </h2>

                                        <p className="text-emerald-300/70 text-sm mt-1">
                                            Personalized performance analysis
                                        </p>
                                    </div>
                                </div>

                                <span className="text-xs text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 px-3 py-2 rounded-full w-fit">
                                    AI Powered ✦
                                </span>

                            </div>

                            <p className="text-slate-300 mb-6 leading-relaxed">
                                Let Gemini analyze your quiz performance and provide
                                personalized recommendations to help you improve.
                            </p>

                            <button
                                onClick={handleGenerateInsights}
                                disabled={generating}
                                className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold px-6 py-3 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20 mb-6 flex items-center gap-3"
                            >
                                {generating ? (
                                    <>
                                        <span className="w-5 h-5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                                        Analyzing Your Performance...
                                    </>
                                ) : (
                                    insights
                                        ? "Regenerate AI Insights ✨"
                                        : "Generate AI Insights ✨"
                                )}
                            </button>

                            {aiMessage && (
                                <p className="text-emerald-300 text-sm mb-5">
                                    {aiMessage}
                                </p>
                            )}

                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-xl px-4 py-3 mb-5">
                                    {error}
                                </div>
                            )}

                            {insights && (
                                <div className="space-y-5 animate-fade-in">

                                    {/* Overall Feedback */}
                                    <div className="bg-[#101714]/80 border border-white/5 rounded-2xl p-5">
                                        <h3 className="font-bold text-emerald-300 mb-3">
                                            Overall Feedback
                                        </h3>

                                        <p className="text-slate-300 leading-relaxed">
                                            {insights.overallFeedback}
                                        </p>

                                        <div className="mt-5 pt-4 border-t border-white/5">
                                            <span className="text-sm text-slate-400">
                                                Performance Level:{" "}
                                            </span>

                                            <span className="text-emerald-300 font-bold">
                                                {insights.performanceLevel}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Strong and weak areas */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                        <div className="bg-[#101714]/80 border border-emerald-400/10 rounded-2xl p-5">
                                            <h3 className="text-emerald-300 font-bold mb-4">
                                                💪 Strong Areas
                                            </h3>

                                            {(insights.strongAreas || []).map((area, index) => (
                                                <p key={index} className="text-slate-300 mb-3 last:mb-0 leading-relaxed">
                                                    ✓ {area}
                                                </p>
                                            ))}
                                        </div>

                                        <div className="bg-[#101714]/80 border border-amber-400/10 rounded-2xl p-5">
                                            <h3 className="text-amber-300 font-bold mb-4">
                                                🎯 Areas to Improve
                                            </h3>

                                            {(insights.weakAreas || []).map((area, index) => (
                                                <p key={index} className="text-slate-300 mb-3 last:mb-0 leading-relaxed">
                                                    • {area}
                                                </p>
                                            ))}
                                        </div>

                                    </div>

                                    {/* Recommendations */}
                                    <div className="bg-[#101714]/80 border border-white/5 rounded-2xl p-5">
                                        <h3 className="font-bold text-emerald-300 mb-5">
                                            Personalized Recommendations
                                        </h3>

                                        <div className="space-y-4">
                                            {(insights.recommendations || []).map((item, index) => (
                                                <div key={index} className="flex gap-3 items-start">
                                                    <span className="w-7 h-7 shrink-0 rounded-lg bg-emerald-400/10 text-emerald-300 flex items-center justify-center text-xs font-bold">
                                                        {index + 1}
                                                    </span>

                                                    <p className="text-slate-300 leading-relaxed pt-1">
                                                        {item}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Improvement Plan */}
                                    <div className="bg-[#101714]/80 border border-white/5 rounded-2xl p-5">
                                        <h3 className="font-bold text-emerald-300 mb-6">
                                            Three-Day Improvement Plan
                                        </h3>

                                        <div className="space-y-5">
                                            {(insights.improvementPlan || []).map((item) => (
                                                <div
                                                    key={item.day}
                                                    className="flex gap-4 items-start"
                                                >
                                                    <div className="shrink-0 bg-emerald-400/10 border border-emerald-400/20 text-emerald-300 rounded-xl px-3 py-2 text-sm font-bold">
                                                        Day {item.day}
                                                    </div>

                                                    <p className="text-slate-300 leading-relaxed pt-2">
                                                        {item.task}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                </div>
                            )}

                        </section>

                    </div>
                )}

                <div className="text-center mt-10 text-xs text-slate-600">
                    Measure your progress. Improve every day. 🌱
                </div>

            </div>
        </div>
    );
};

export default QuizAnalytics;


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api";

const MyQuizzes = () => {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(`${API_URL}/quizzes`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch quizzes."
                    );
                }

                setQuizzes(data.quizzes || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    const completedQuizzes = quizzes.filter(
        (quiz) => quiz.attempted
    );

    const pendingQuizzes = quizzes.filter(
        (quiz) => !quiz.attempted
    );

    const totalQuestions = quizzes.reduce(
        (total, quiz) => total + (quiz.totalQuestions || 0),
        0
    );

    const totalCorrectAnswers = completedQuizzes.reduce(
        (total, quiz) => total + (quiz.score || 0),
        0
    );

    const averageScore = completedQuizzes.length
        ? Math.round(
            completedQuizzes.reduce((total, quiz) => {
                const percentage = quiz.totalQuestions > 0
                    ? (quiz.score / quiz.totalQuestions) * 100
                    : 0;

                return total + percentage;
            }, 0) / completedQuizzes.length
        )
        : 0;

    const getDifficultyStyle = (difficulty) => {
        switch (difficulty?.toLowerCase()) {
            case "easy":
                return "bg-emerald-400/10 text-emerald-300 border-emerald-400/20";
            case "hard":
                return "bg-red-400/10 text-red-300 border-red-400/20";
            default:
                return "bg-amber-400/10 text-amber-300 border-amber-400/20";
        }
    };

    const getScoreColor = (percentage) => {
        if (percentage >= 75) return "text-emerald-300";
        if (percentage >= 40) return "text-amber-300";
        return "text-red-300";
    };

    if (loading) {
        return (
            <div className="min-h-screen ambient-background flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin mb-5" />
                <p className="text-emerald-300 font-medium animate-pulse">
                    Loading your quiz history...
                </p>
            </div>
        );
    }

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
                                    🧠
                                </div>

                                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-400">
                                    Your Learning Progress
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                                My <span className="gradient-text">Quizzes</span>
                            </h1>

                            <p className="text-slate-400 mt-3 max-w-xl">
                                Review your AI-generated quizzes, check your scores,
                                and keep improving your knowledge.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/quiz-generator")}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center gap-2"
                        >
                            <span className="text-xl">+</span>
                            Generate Quiz
                        </button>

                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl px-5 py-4 mb-7 flex justify-between items-center gap-3">
                        <span>{error}</span>
                        <button
                            onClick={() => setError("")}
                            className="hover:text-white"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-9">

                    {[
                        {
                            label: "Total Quizzes",
                            value: quizzes.length,
                            icon: "📚"
                        },
                        {
                            label: "Completed",
                            value: completedQuizzes.length,
                            icon: "✓"
                        },
                        {
                            label: "Pending",
                            value: pendingQuizzes.length,
                            icon: "⏳"
                        },
                        {
                            label: "Average Score",
                            value: `${averageScore}%`,
                            icon: "🎯"
                        }
                    ].map((stat, index) => (
                        <div
                            key={stat.label}
                            style={{ animationDelay: `${index * 100}ms` }}
                            className="glass-panel rounded-2xl p-5 hover:border-emerald-400/30 transition-all duration-300 hover:-translate-y-1 animate-slide-up"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-sm text-slate-400">
                                    {stat.label}
                                </p>
                                <span className="text-xl">{stat.icon}</span>
                            </div>

                            <h2 className="text-3xl font-bold text-white">
                                {stat.value}
                            </h2>
                        </div>
                    ))}

                </div>

                {/* Performance overview */}
                {quizzes.length > 0 && (
                    <div className="glass-panel rounded-2xl p-5 md:p-6 mb-9 animate-slide-up">

                        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">
                            <div>
                                <h2 className="text-lg font-bold">
                                    Your Practice Overview
                                </h2>
                                <p className="text-sm text-slate-400 mt-1">
                                    A quick look at your quiz activity.
                                </p>
                            </div>

                            <span className="text-emerald-300 text-sm font-semibold">
                                Keep Learning ✦
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                            <div className="bg-[#101714] border border-white/5 rounded-xl p-4">
                                <p className="text-sm text-slate-400 mb-2">
                                    Questions Available
                                </p>
                                <p className="text-2xl font-bold text-white">
                                    {totalQuestions}
                                </p>
                            </div>

                            <div className="bg-[#101714] border border-white/5 rounded-xl p-4">
                                <p className="text-sm text-slate-400 mb-2">
                                    Correct Answers
                                </p>
                                <p className="text-2xl font-bold text-emerald-300">
                                    {totalCorrectAnswers}
                                </p>
                            </div>

                            <div className="bg-[#101714] border border-white/5 rounded-xl p-4">
                                <p className="text-sm text-slate-400 mb-2">
                                    Quizzes Attempted
                                </p>
                                <p className="text-2xl font-bold text-white">
                                    {completedQuizzes.length}
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                {/* Quiz list heading */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold">
                            Your Quiz Library
                        </h2>
                        <p className="text-sm text-slate-400 mt-1">
                            All your generated quizzes in one place.
                        </p>
                    </div>

                    <span className="text-xs text-slate-500">
                        {quizzes.length} quizzes
                    </span>
                </div>

                {/* Empty state */}
                {!error && quizzes.length === 0 && (
                    <div className="glass-panel rounded-3xl p-10 md:p-16 text-center animate-fade-in">

                        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-4xl mb-6">
                            📝
                        </div>

                        <h2 className="text-2xl font-bold mb-3">
                            No quizzes yet
                        </h2>

                        <p className="text-slate-400 max-w-md mx-auto mb-8">
                            Your learning journey starts here. Generate your
                            first AI quiz and challenge your understanding.
                        </p>

                        <button
                            onClick={() => navigate("/quiz-generator")}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-7 py-3 rounded-xl transition hover:-translate-y-1"
                        >
                            Generate Your First Quiz →
                        </button>

                    </div>
                )}

                {/* Quiz Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                    {quizzes.map((quiz, index) => {
                        const percentage = quiz.attempted && quiz.totalQuestions > 0
                            ? Math.round(
                                (quiz.score / quiz.totalQuestions) * 100
                            )
                            : null;

                        return (
                            <div
                                key={quiz._id}
                                style={{ animationDelay: `${index * 80}ms` }}
                                className="group glass-panel rounded-2xl p-6 hover:border-emerald-400/40 hover:-translate-y-1 transition-all duration-300 animate-slide-up"
                            >

                                {/* Card top */}
                                <div className="flex justify-between items-start gap-3 mb-6">

                                    <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                        📘
                                    </div>

                                    <div className="flex flex-col items-end gap-2">
                                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border capitalize ${getDifficultyStyle(quiz.difficulty)}`}>
                                            {quiz.difficulty || "Medium"}
                                        </span>

                                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                                            quiz.attempted
                                                ? "bg-emerald-400/10 text-emerald-300"
                                                : "bg-amber-400/10 text-amber-300"
                                        }`}>
                                            {quiz.attempted ? "✓ Completed" : "● Pending"}
                                        </span>
                                    </div>

                                </div>

                                {/* Title */}
                                <h3 className="text-xl font-bold text-white mb-2 break-words group-hover:text-emerald-300 transition-colors">
                                    {quiz.title || "Untitled Quiz"}
                                </h3>

                                <p className="text-sm text-slate-400 mb-6">
                                    Topic: <span className="text-slate-300">
                                        {quiz.topic || "General"}
                                    </span>
                                </p>

                                {/* Quiz details */}
                                <div className="bg-[#101714] border border-white/5 rounded-xl p-4 mb-5">

                                    <div className="flex justify-between items-center text-sm mb-3">
                                        <span className="text-slate-400">
                                            Total Questions
                                        </span>
                                        <span className="font-semibold text-white">
                                            {quiz.totalQuestions}
                                        </span>
                                    </div>

                                    {quiz.attempted && (
                                        <>
                                            <div className="flex justify-between items-center text-sm mb-3">
                                                <span className="text-slate-400">
                                                    Your Score
                                                </span>
                                                <span className="font-semibold text-emerald-300">
                                                    {quiz.score}/{quiz.totalQuestions}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center text-sm">
                                                <span className="text-slate-400">
                                                    Percentage
                                                </span>
                                                <span className={`font-bold ${getScoreColor(percentage)}`}>
                                                    {percentage}%
                                                </span>
                                            </div>

                                            {/* Progress bar */}
                                            <div className="mt-4 h-2 rounded-full bg-white/5 overflow-hidden">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 transition-all duration-700"
                                                    style={{
                                                        width: `${Math.min(100, Math.max(0, percentage))}%`
                                                    }}
                                                />
                                            </div>
                                        </>
                                    )}

                                    {!quiz.attempted && (
                                        <p className="text-xs text-amber-300 mt-2">
                                            Complete this quiz to see your score.
                                        </p>
                                    )}

                                </div>

                                {/* Action */}
                                <button
                                    onClick={() => {
                                        if (!quiz.attempted) {
                                            navigate(`/quiz/${quiz._id}`);
                                        }
                                    }}
                                    disabled={quiz.attempted}
                                    className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/5 disabled:text-slate-500 disabled:border disabled:border-white/5 text-slate-950 font-semibold rounded-xl p-3.5 transition-all duration-300"
                                >
                                    {quiz.attempted
                                        ? "✓ Quiz Completed"
                                        : "Start Quiz →"}
                                </button>

                            </div>
                        );
                    })}

                </div>

                {/* Footer */}
                {quizzes.length > 0 && (
                    <div className="text-center mt-10 text-xs text-slate-600">
                        Every quiz is another step towards mastery. 🌱
                    </div>
                )}

            </div>
        </div>
    );
};

export default MyQuizzes;

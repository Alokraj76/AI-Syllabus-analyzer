
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const Analytics = () => {
    const navigate = useNavigate();

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(
                    "https://ai-syllabus-analyzer.onrender.com/api/study-plans/analytics",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch analytics."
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

    if (loading) {
        return (
            <div className="min-h-screen ambient-background flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin mb-5" />
                <p className="text-emerald-300 font-medium animate-pulse">
                    Analyzing your study performance...
                </p>
            </div>
        );
    }

    if (error || !analytics) {
        return (
            <div className="min-h-screen ambient-background text-white flex flex-col items-center justify-center p-6">
                <div className="glass-panel rounded-2xl p-8 text-center max-w-md w-full">
                    <div className="text-4xl mb-4">⚠️</div>
                    <p className="text-red-300 mb-6">
                        {error || "Analytics data is unavailable."}
                    </p>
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

    const weeklyActivity = analytics.weeklyActivity || [];

    const totalTasks = analytics.totalTasks ?? 0;
    const completedTasks = analytics.completedTasks ?? 0;
    const pendingTasks = analytics.pendingTasks ?? 0;
    const completionPercentage = Math.min(
        100,
        Math.max(0, analytics.completionPercentage ?? 0)
    );

    const maxActivity = Math.max(
        1,
        ...weeklyActivity.map((day) => day.completed || 0)
    );

    const stats = [
        {
            label: "Total Tasks",
            value: totalTasks,
            description: "Tasks in your study plans",
            icon: "📚"
        },
        {
            label: "Completed Tasks",
            value: completedTasks,
            description: "Successfully completed",
            icon: "✓"
        },
        {
            label: "Pending Tasks",
            value: pendingTasks,
            description: "Tasks waiting for you",
            icon: "⏳"
        },
        {
            label: "Study Hours Completed",
            value: analytics.totalStudyHours ?? 0,
            description: "Total learning hours",
            icon: "⏱️"
        }
    ];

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
                                    Your Learning Performance
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                                Study <span className="gradient-text">Analytics</span>
                            </h1>

                            <p className="text-slate-400 mt-3 max-w-xl">
                                Track your learning progress, understand your
                                productivity, and build better study habits.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/study-planner")}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/20"
                        >
                            Open Study Planner →
                        </button>

                    </div>
                </div>

                {/* Statistics */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">

                    {stats.map((stat, index) => (
                        <div
                            key={stat.label}
                            style={{ animationDelay: `${index * 100}ms` }}
                            className="glass-panel rounded-2xl p-6 hover:border-emerald-400/30 hover:-translate-y-1 transition-all duration-300 animate-slide-up"
                        >
                            <div className="flex justify-between items-center mb-5">
                                <p className="text-slate-400 text-sm">
                                    {stat.label}
                                </p>

                                <span className="text-xl">
                                    {stat.icon}
                                </span>
                            </div>

                            <h2 className="text-3xl font-bold text-emerald-300">
                                {stat.value}
                            </h2>

                            <p className="text-slate-500 text-xs mt-2">
                                {stat.description}
                            </p>
                        </div>
                    ))}

                </section>

                {/* Completion Progress */}
                <section className="glass-panel rounded-3xl p-6 md:p-8 mb-8 animate-slide-up">

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-7">

                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center text-xl">
                                    🎯
                                </div>

                                <h2 className="text-xl font-bold">
                                    Overall Completion
                                </h2>
                            </div>

                            <p className="text-sm text-slate-400">
                                Your progress across all study tasks.
                            </p>
                        </div>

                        <div className="text-4xl font-bold gradient-text">
                            {completionPercentage}%
                        </div>

                    </div>

                    <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-emerald-600 to-emerald-300 rounded-full transition-all duration-1000"
                            style={{
                                width: `${completionPercentage}%`
                            }}
                        />
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between gap-3 mt-4">

                        <p className="text-sm text-slate-400">
                            <span className="text-emerald-300 font-semibold">
                                {completedTasks}
                            </span>{" "}
                            of {totalTasks} tasks completed
                        </p>

                        <p className="text-sm text-slate-400">
                            {pendingTasks} tasks remaining
                        </p>

                    </div>

                    {/* Progress breakdown */}
                    <div className="grid grid-cols-2 gap-4 mt-7">

                        <div className="bg-[#101714] border border-emerald-400/10 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                <span className="text-xs text-slate-400">
                                    Completed
                                </span>
                            </div>

                            <p className="text-2xl font-bold text-emerald-300">
                                {completedTasks}
                            </p>
                        </div>

                        <div className="bg-[#101714] border border-amber-400/10 rounded-xl p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-2 h-2 rounded-full bg-amber-400" />
                                <span className="text-xs text-slate-400">
                                    Pending
                                </span>
                            </div>

                            <p className="text-2xl font-bold text-amber-300">
                                {pendingTasks}
                            </p>
                        </div>

                    </div>

                </section>

                {/* Weekly Activity */}
                <section className="glass-panel rounded-3xl p-6 md:p-8 animate-slide-up">

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">

                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center text-xl">
                                    📈
                                </div>

                                <h2 className="text-xl font-bold">
                                    Weekly Study Activity
                                </h2>
                            </div>

                            <p className="text-sm text-slate-400">
                                Completed tasks over the last seven days.
                            </p>
                        </div>

                        <span className="text-xs text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 px-3 py-2 rounded-full w-fit">
                            Last 7 Days
                        </span>

                    </div>

                    {weeklyActivity.length > 0 ? (

                        <div className="bg-[#101714]/70 border border-white/5 rounded-2xl p-4 md:p-6">

                            <div className="flex items-end justify-between gap-2 sm:gap-4 h-64">

                                {weeklyActivity.map((day) => {
                                    const completed = day.completed || 0;

                                    const barHeight = completed > 0
                                        ? Math.max(
                                            8,
                                            (completed / maxActivity) * 100
                                        )
                                        : 0;

                                    const dayLabel = new Date(
                                        day.date + "T00:00:00"
                                    ).toLocaleDateString("en-US", {
                                        weekday: "short"
                                    });

                                    return (
                                        <div
                                            key={day.date}
                                            className="flex-1 flex flex-col items-center justify-end h-full gap-3 min-w-0"
                                        >

                                            <span className="text-sm font-semibold text-emerald-300">
                                                {completed}
                                            </span>

                                            <div className="w-full flex-1 flex items-end justify-center">
                                                <div
                                                    className="w-full max-w-12 bg-gradient-to-t from-emerald-700 to-emerald-300 hover:from-emerald-500 hover:to-emerald-200 rounded-t-lg transition-all duration-500"
                                                    style={{
                                                        height: `${barHeight}%`
                                                    }}
                                                    title={`${completed} tasks completed`}
                                                />
                                            </div>

                                            <span className="text-xs text-slate-400">
                                                {dayLabel}
                                            </span>

                                        </div>
                                    );
                                })}

                            </div>

                        </div>

                    ) : (

                        <div className="bg-[#101714] border border-white/5 rounded-2xl p-10 text-center">
                            <div className="text-3xl mb-3">📅</div>
                            <p className="text-slate-300 font-medium">
                                No weekly activity available
                            </p>
                            <p className="text-slate-500 text-sm mt-2">
                                Complete study tasks to see your activity here.
                            </p>
                        </div>

                    )}

                    <div className="flex items-center gap-2 mt-5 text-xs text-slate-500">
                        <span className="w-3 h-3 rounded-sm bg-emerald-400" />
                        Completed tasks
                    </div>

                </section>

                {/* Action Section */}
                <section className="mt-8 rounded-3xl border border-emerald-400/20 bg-gradient-to-r from-emerald-950/50 to-[#18231E] p-6 md:p-8">

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                        <div>
                            <h2 className="text-xl font-bold mb-2">
                                Keep Your Learning Momentum
                            </h2>

                            <p className="text-sm text-slate-400 max-w-xl">
                                Stay consistent, complete your pending tasks,
                                and turn your learning goals into achievements.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/study-planner")}
                            className="shrink-0 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-3 rounded-xl transition hover:-translate-y-1"
                        >
                            View Study Planner →
                        </button>

                    </div>

                </section>

                <div className="text-center mt-10 text-xs text-slate-600">
                    Small progress every day leads to big achievements. 🌱
                </div>

            </div>
        </div>
    );
};

export default Analytics;

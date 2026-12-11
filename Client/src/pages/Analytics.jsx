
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
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading analytics...
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4">
                <p className="text-red-400">{error}</p>
                <button
                    onClick={() => navigate("/dashboard")}
                    className="bg-indigo-600 px-5 py-3 rounded-xl"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const stats = [
        {
            label: "Total Tasks",
            value: analytics.totalTasks,
            color: "text-indigo-400"
        },
        {
            label: "Completed Tasks",
            value: analytics.completedTasks,
            color: "text-green-400"
        },
        {
            label: "Pending Tasks",
            value: analytics.pendingTasks,
            color: "text-yellow-400"
        },
        {
            label: "Study Hours Completed",
            value: analytics.totalStudyHours,
            color: "text-purple-400"
        }
    ];

    const maxActivity = Math.max(
        1,
        ...analytics.weeklyActivity.map((day) => day.completed)
    );

    return (
        <div className="min-h-screen bg-slate-950 text-white p-5 md:p-10">

            <div className="max-w-6xl mx-auto">

                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to Dashboard
                </button>

                {/* Header */}
                <div className="mb-10">
                    <p className="text-indigo-400 font-semibold mb-2">
                        YOUR LEARNING PERFORMANCE
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold">
                        Study Analytics
                    </h1>

                    <p className="text-slate-400 mt-2">
                        Track your learning progress and study performance.
                    </p>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                    {stats.map((stat) => (
                        <div
                            key={stat.label}
                            className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                        >
                            <p className="text-slate-400 text-sm">
                                {stat.label}
                            </p>

                            <h2 className={`text-3xl font-bold mt-3 ${stat.color}`}>
                                {stat.value}
                            </h2>
                        </div>
                    ))}

                </div>

                {/* Completion Progress */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-8">

                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">
                            Overall Completion
                        </h2>

                        <span className="text-2xl font-bold text-indigo-400">
                            {analytics.completionPercentage}%
                        </span>
                    </div>

                    <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                            style={{
                                width: `${analytics.completionPercentage}%`
                            }}
                        />
                    </div>

                    <p className="text-slate-400 text-sm mt-3">
                        {analytics.completedTasks} of {analytics.totalTasks} tasks completed.
                    </p>

                </div>

                {/* Weekly Activity */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

                    <h2 className="text-xl font-bold mb-2">
                        Weekly Study Activity
                    </h2>

                    <p className="text-slate-400 text-sm mb-8">
                        Completed tasks over the last seven days.
                    </p>

                    <div className="flex items-end justify-between gap-3 h-64">

                        {analytics.weeklyActivity.map((day) => (
                            <div
                                key={day.date}
                                className="flex-1 flex flex-col items-center justify-end h-full gap-3"
                            >

                                <span className="text-sm text-slate-300">
                                    {day.completed}
                                </span>

                                <div className="w-full flex-1 flex items-end">
                                    <div
                                        className="w-full bg-indigo-500 hover:bg-indigo-400 rounded-t-lg transition-all"
                                        style={{
                                            height: `${Math.max(
                                                day.completed > 0 ? 8 : 0,
                                                (day.completed / maxActivity) * 100
                                            )}%`
                                        }}
                                    />
                                </div>

                                <span className="text-xs text-slate-400">
                                    {new Date(
                                        day.date + "T00:00:00"
                                    ).toLocaleDateString("en-US", {
                                        weekday: "short"
                                    })}
                                </span>

                            </div>
                        ))}

                    </div>

                </div>

                {/* Footer */}
                <div className="mt-8 flex justify-center">
                    <button
                        onClick={() => navigate("/study-planner")}
                        className="bg-indigo-600 hover:bg-indigo-700 px-7 py-3 rounded-xl font-medium"
                    >
                        View Study Planner
                    </button>
                </div>

            </div>
        </div>
    );
};

export default Analytics;

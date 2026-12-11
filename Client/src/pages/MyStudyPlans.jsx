
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

import {
    CalendarDays,
    BookOpen,
    Clock,
    ArrowRight,
    Trash2,
    Plus,
    Sparkles,
    GraduationCap,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Target,
    X,
    AlertTriangle
} from "lucide-react";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api/study-plans";

export default function MyStudyPlans() {
    const navigate = useNavigate();

    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch all saved study plans
    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please log in first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(API_URL, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load study plans."
                    );
                }

                setPlans(data.studyPlans || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPlans();
    }, []);

    // Delete a study plan
    const handleDelete = async (planId) => {
        try {
            setDeletingId(planId);
            setError("");
            setMessage("");

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please log in first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(`${API_URL}/${planId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to delete study plan."
                );
            }

            setPlans((previousPlans) =>
                previousPlans.filter((plan) => plan._id !== planId)
            );

            setMessage("Study plan deleted successfully!");
            setConfirmDelete(null);

        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "Not scheduled";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Circular progress component
    const ProgressCircle = ({ progress }) => {
        const radius = 35;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference * (1 - progress / 100);

        return (
            <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 90 90" className="-rotate-90 w-full h-full">
                    <circle
                        cx="45"
                        cy="45"
                        r={radius}
                        fill="none"
                        stroke="#293a30"
                        strokeWidth="7"
                    />
                    <circle
                        cx="45"
                        cy="45"
                        r={radius}
                        fill="none"
                        stroke="#34d399"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        className="transition-all duration-700"
                    />
                </svg>

                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xl font-bold text-white">
                        {progress}%
                    </span>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#101714] text-slate-100 ambient-background p-4 sm:p-6 lg:p-10">

            <div className="max-w-6xl mx-auto">

                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/dashboard")}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-300 transition mb-8 text-sm"
                >
                    <ArrowRight size={17} className="rotate-180" />
                    Back to Dashboard
                </button>

                {/* Header */}
                <header className="flex flex-wrap justify-between items-center gap-5 mb-9">

                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/15 text-emerald-300 text-xs font-semibold mb-4">
                            <GraduationCap size={14} />
                            YOUR LEARNING JOURNEY
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                            My Study{" "}
                            <span className="text-emerald-400">
                                Plans
                            </span>
                        </h1>

                        <p className="text-slate-400 mt-3 text-sm sm:text-base">
                            Manage your schedules, track progress and stay consistent.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/study-planner")}
                        className="flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-[#102018] font-bold px-5 py-3 rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-emerald-500/10"
                    >
                        <Plus size={19} />
                        Create New Plan
                    </button>
                </header>

                {/* Summary Banner */}
                <section className="relative overflow-hidden bg-gradient-to-br from-[#173b2b] to-[#14271e] border border-emerald-400/15 rounded-2xl p-5 sm:p-6 mb-8">
                    <div className="absolute -right-12 -top-16 w-48 h-48 bg-emerald-400/10 blur-3xl rounded-full" />

                    <div className="relative flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-300/10 border border-emerald-300/20 flex items-center justify-center">
                            <Target size={25} className="text-emerald-300" />
                        </div>

                        <div>
                            <h2 className="font-bold text-lg">
                                Your goals deserve consistency.
                            </h2>
                            <p className="text-emerald-100/60 text-sm mt-1">
                                You have {plans.length} saved study{" "}
                                {plans.length === 1 ? "plan" : "plans"}.
                                Keep moving forward!
                            </p>
                        </div>
                    </div>
                </section>

                {/* Success Message */}
                {message && (
                    <div className="flex items-center gap-3 bg-emerald-400/[0.07] border border-emerald-400/20 text-emerald-300 p-4 rounded-xl mb-6">
                        <CheckCircle2 size={19} />
                        <p className="text-sm">{message}</p>
                        <button
                            onClick={() => setMessage("")}
                            className="ml-auto"
                            aria-label="Dismiss message"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="flex items-center gap-3 bg-red-400/[0.07] border border-red-400/20 text-red-300 p-4 rounded-xl mb-6">
                        <AlertCircle size={19} />
                        <p className="text-sm">{error}</p>
                        <button
                            onClick={() => setError("")}
                            className="ml-auto"
                            aria-label="Dismiss error"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="bg-[#18231e] border border-white/[0.06] rounded-2xl p-16 text-center">
                        <Loader2
                            size={35}
                            className="text-emerald-400 animate-spin mx-auto mb-4"
                        />
                        <p className="text-slate-400 text-sm">
                            Loading your study plans...
                        </p>
                    </div>
                ) : plans.length === 0 ? (

                    /* Empty State */
                    <div className="bg-[#18231e] border border-white/[0.06] rounded-3xl p-10 sm:p-16 text-center">
                        <div className="w-20 h-20 rounded-3xl bg-emerald-400/10 border border-emerald-400/15 flex items-center justify-center mx-auto">
                            <BookOpen
                                size={38}
                                className="text-emerald-400"
                            />
                        </div>

                        <h2 className="text-2xl font-bold mt-6">
                            No study plans yet
                        </h2>

                        <p className="text-slate-400 mt-3 max-w-md mx-auto text-sm leading-relaxed">
                            Your learning journey starts with a plan.
                            Create your first personalized study schedule and
                            turn your goals into daily actions.
                        </p>

                        <button
                            onClick={() => navigate("/study-planner")}
                            className="mt-7 inline-flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-[#102018] px-6 py-3 rounded-xl font-bold transition"
                        >
                            <Plus size={19} />
                            Create Your First Plan
                        </button>
                    </div>

                ) : (

                    /* Study Plan Cards */
                    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">

                        {plans.map((plan, index) => {

                            const completed = (plan.tasks || []).filter(
                                (task) => task.status === "completed"
                            ).length;

                            const total = (plan.tasks || []).length;

                            const progress = total
                                ? Math.round((completed / total) * 100)
                                : 0;

                            return (
                                <div
                                    key={plan._id}
                                    style={{
                                        animationDelay: `${index * 80}ms`
                                    }}
                                    className="animate-slide-up group bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 sm:p-6 hover:border-emerald-400/30 hover:bg-[#1b2a22] hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-black/10"
                                >

                                    {/* Card Header */}
                                    <div className="flex justify-between items-start gap-3">
                                        <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                            <BookOpen
                                                size={22}
                                                className="text-emerald-400"
                                            />
                                        </div>

                                        <span className={`text-[10px] font-semibold px-3 py-1.5 rounded-full ${
                                            progress === 100 && total > 0
                                                ? "bg-emerald-400/10 text-emerald-300"
                                                : "bg-amber-400/10 text-amber-300"
                                        }`}>
                                            {progress === 100 && total > 0
                                                ? "Completed"
                                                : "In Progress"}
                                        </span>
                                    </div>

                                    {/* Plan Title */}
                                    <h2 className="text-lg font-bold mt-5 line-clamp-2">
                                        {plan.title || "Untitled Study Plan"}
                                    </h2>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Personalized study schedule
                                    </p>

                                    {/* Plan Information */}
                                    <div className="grid grid-cols-2 gap-3 mt-5">
                                        <div className="bg-[#101a15] rounded-xl p-3">
                                            <CalendarDays
                                                size={17}
                                                className="text-emerald-400 mb-2"
                                            />
                                            <p className="text-[10px] text-slate-500">
                                                Start Date
                                            </p>
                                            <p className="text-xs font-semibold mt-1">
                                                {formatDate(plan.startDate)}
                                            </p>
                                        </div>

                                        <div className="bg-[#101a15] rounded-xl p-3">
                                            <Clock
                                                size={17}
                                                className="text-cyan-400 mb-2"
                                            />
                                            <p className="text-[10px] text-slate-500">
                                                Daily Hours
                                            </p>
                                            <p className="text-xs font-semibold mt-1">
                                                {plan.dailyStudyHours} hours
                                            </p>
                                        </div>
                                    </div>

                                    {/* Progress */}
                                    <div className="mt-6 flex items-center gap-4">
                                        <ProgressCircle progress={progress} />

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold">
                                                Your Progress
                                            </p>

                                            <p className="text-xs text-slate-400 mt-2">
                                                {completed} of {total} tasks completed
                                            </p>

                                            <p className="text-xs text-emerald-400 mt-2">
                                                {total === 0
                                                    ? "Tasks not added yet"
                                                    : progress === 100
                                                        ? "All tasks completed!"
                                                        : "Keep up the momentum!"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="mt-5 h-1.5 bg-[#293a30] rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full transition-all duration-700"
                                            style={{
                                                width: `${progress}%`
                                            }}
                                        />
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3 mt-6">

                                        <button
                                            onClick={() =>
                                                navigate(`/study-planner/${plan._id}`)
                                            }
                                            className="flex-1 flex items-center justify-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-[#102018] font-bold p-3 rounded-xl text-sm transition"
                                        >
                                            Open Plan
                                            <ArrowRight size={17} />
                                        </button>

                                        <button
                                            onClick={() => setConfirmDelete(plan)}
                                            disabled={deletingId === plan._id}
                                            className="flex items-center justify-center bg-red-400/10 text-red-400 hover:bg-red-500 hover:text-white px-4 rounded-xl transition disabled:opacity-50"
                                            title="Delete Study Plan"
                                            aria-label="Delete study plan"
                                        >
                                            <Trash2 size={19} />
                                        </button>

                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Delete Confirmation Dialog */}
                {confirmDelete && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
                        <div className="w-full max-w-md bg-[#18231e] border border-white/10 rounded-2xl p-6 shadow-2xl animate-slide-up">

                            <div className="w-12 h-12 rounded-xl bg-red-400/10 flex items-center justify-center mb-5">
                                <AlertTriangle
                                    size={25}
                                    className="text-red-400"
                                />
                            </div>

                            <h2 className="text-xl font-bold">
                                Delete Study Plan?
                            </h2>

                            <p className="text-slate-400 text-sm mt-3 leading-relaxed">
                                Are you sure you want to delete{" "}
                                <span className="text-white font-semibold">
                                    {confirmDelete.title}
                                </span>
                                ? This action cannot be undone.
                            </p>

                            <div className="flex gap-3 mt-7">
                                <button
                                    onClick={() => setConfirmDelete(null)}
                                    disabled={deletingId !== null}
                                    className="flex-1 border border-white/10 hover:bg-white/[0.05] text-slate-300 p-3 rounded-xl transition text-sm font-semibold"
                                >
                                    Cancel
                                </button>

                                <button
                                    onClick={() => handleDelete(confirmDelete._id)}
                                    disabled={deletingId !== null}
                                    className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-400 disabled:opacity-50 text-white p-3 rounded-xl transition text-sm font-semibold"
                                >
                                    {deletingId ? (
                                        <>
                                            <Loader2 size={17} className="animate-spin" />
                                            Deleting...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 size={17} />
                                            Delete Plan
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <footer className="text-center text-slate-600 text-xs mt-12 pb-5">
                    © 2026 SyllabusAI · Smart Learning Powered by AI
                </footer>

            </div>
        </div>
    );
}

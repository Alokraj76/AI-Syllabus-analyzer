
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { auth } from "../services/firebase";

import {
    ArrowLeft,
    CalendarDays,
    Clock,
    BookOpen,
    CheckCircle2,
    Circle,
    Target,
    Sparkles,
    Plus,
    Brain,
    Pencil,
    AlertCircle,
    Loader2,
    ListChecks,
    TrendingUp
} from "lucide-react";

const API = "https://ai-syllabus-analyzer.onrender.com/api/study-plans";

const StudyPlanDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [adding, setAdding] = useState(false);
    const [updatingTaskId, setUpdatingTaskId] = useState(null);
    const [showTaskForm, setShowTaskForm] = useState(true);

    const [taskForm, setTaskForm] = useState({
        unitName: "",
        topicName: "",
        date: new Date().toLocaleDateString("en-CA"),
        estimatedHours: 1,
        difficulty: "Medium"
    });

    const fetchPlan = async () => {
        try {
            setLoading(true);
            setError("");

            const user = auth.currentUser;
            if (!user) throw new Error("Please login first.");

            const token = await user.getIdToken();

            const response = await fetch(`${API}/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load study plan.");
            }

            setPlan(data.studyPlan);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlan();
    }, [id]);

    // Toggle task status
    const toggleTask = async (task) => {
        try {
            setError("");

            const user = auth.currentUser;
            if (!user) throw new Error("Please login first.");

            setUpdatingTaskId(task._id);

            const token = await user.getIdToken();

            const newStatus =
                task.status === "completed" ? "pending" : "completed";

            const response = await fetch(
                `${API}/${id}/tasks/${task._id}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not update task.");
            }

            setPlan(data.studyPlan);

        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingTaskId(null);
        }
    };

    // Add manual task
    const handleAddTask = async (e) => {
        e.preventDefault();

        try {
            setAdding(true);
            setError("");

            const user = auth.currentUser;
            if (!user) throw new Error("Please login first.");

            const token = await user.getIdToken();

            const response = await fetch(`${API}/${id}/tasks`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...taskForm,
                    estimatedHours: Number(taskForm.estimatedHours)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not add task.");
            }

            setPlan(data.studyPlan);

            setTaskForm({
                unitName: "",
                topicName: "",
                date: new Date().toLocaleDateString("en-CA"),
                estimatedHours: 1,
                difficulty: "Medium"
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setAdding(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex items-center justify-center">
                <div className="text-center">
                    <Loader2
                        size={35}
                        className="text-emerald-400 animate-spin mx-auto mb-4"
                    />
                    <p className="text-slate-400 text-sm">
                        Loading your study roadmap...
                    </p>
                </div>
            </div>
        );
    }

    if (error && !plan) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex flex-col items-center justify-center gap-5 p-6">
                <AlertCircle size={40} className="text-red-400" />
                <p className="text-red-300 text-center">{error}</p>
                <button
                    onClick={() => navigate("/study-planner")}
                    className="bg-emerald-400 text-[#102018] px-5 py-3 rounded-xl font-bold"
                >
                    Back to Planner
                </button>
            </div>
        );
    }

    if (!plan) return null;

    const tasks = plan.tasks || [];

    const completedTasks = tasks.filter(
        (task) => task.status === "completed"
    ).length;

    const pendingTasks = tasks.length - completedTasks;

    const progress = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const totalHours = tasks.reduce(
        (sum, task) => sum + Number(task.estimatedHours || 0),
        0
    );

    const groupedTasks = tasks.reduce((groups, task) => {
        const date = new Date(task.date).toLocaleDateString("en-CA");

        if (!groups[date]) groups[date] = [];
        groups[date].push(task);

        return groups;
    }, {});

    const difficultyColors = {
        Easy: "text-emerald-300 bg-emerald-400/10 border-emerald-400/10",
        Medium: "text-amber-300 bg-amber-400/10 border-amber-400/10",
        Hard: "text-red-300 bg-red-400/10 border-red-400/10"
    };

    const inputClass =
        "w-full bg-[#101a15] border border-white/10 rounded-xl p-3.5 text-slate-200 outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10 transition placeholder:text-slate-600";

    const stats = [
        {
            title: "Total Tasks",
            value: tasks.length,
            icon: ListChecks,
            color: "text-cyan-400",
            bg: "bg-cyan-400/10"
        },
        {
            title: "Completed",
            value: completedTasks,
            icon: CheckCircle2,
            color: "text-emerald-400",
            bg: "bg-emerald-400/10"
        },
        {
            title: "Pending",
            value: pendingTasks,
            icon: Clock,
            color: "text-amber-400",
            bg: "bg-amber-400/10"
        },
        {
            title: "Study Hours",
            value: totalHours,
            icon: Target,
            color: "text-teal-400",
            bg: "bg-teal-400/10"
        }
    ];

    return (
        <div className="min-h-screen bg-[#101714] text-slate-100 ambient-background p-4 sm:p-6 lg:p-10">

            <div className="max-w-6xl mx-auto">

                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/my-study-plans")}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-300 transition mb-8 text-sm"
                >
                    <ArrowLeft size={17} />
                    Back to My Study Plans
                </button>

                {/* Header */}
                <header className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-8 border border-emerald-300/15 bg-gradient-to-br from-[#173d2c] via-[#174331] to-[#12251c] shadow-xl shadow-black/20">

                    <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl" />

                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-300/10 border border-emerald-200/15 text-emerald-200 text-xs font-semibold mb-5">
                            <Sparkles size={14} />
                            YOUR PERSONAL STUDY ROADMAP
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                            {plan.title}
                        </h1>

                        <div className="flex flex-wrap items-center gap-4 mt-5 text-sm text-emerald-100/70">
                            <span className="flex items-center gap-2">
                                <Clock size={16} />
                                {plan.dailyStudyHours} hours per day
                            </span>

                            <span className="flex items-center gap-2">
                                <Brain size={16} />
                                {plan.planningMethod.toUpperCase()} planning
                            </span>

                            <span className="flex items-center gap-2">
                                <CalendarDays size={16} />
                                {new Date(plan.startDate).toLocaleDateString("en-IN")}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Error */}
                {error && (
                    <div className="flex items-center gap-3 bg-red-400/[0.07] border border-red-400/20 text-red-300 p-4 rounded-xl mb-6">
                        <AlertCircle size={19} />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                {/* Statistics */}
                <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-5 mb-8">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                style={{ animationDelay: `${index * 80}ms` }}
                                className="animate-slide-up bg-[#18231e] border border-white/[0.06] rounded-2xl p-4 sm:p-5 hover:border-emerald-400/20 transition"
                            >
                                <div className="flex justify-between items-center gap-2">
                                    <p className="text-xs sm:text-sm text-slate-400">
                                        {stat.title}
                                    </p>
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.bg}`}>
                                        <Icon size={18} className={stat.color} />
                                    </div>
                                </div>

                                <h2 className="text-2xl sm:text-3xl font-extrabold mt-4">
                                    {stat.value}
                                </h2>
                            </div>
                        );
                    })}
                </section>

                {/* Overall Progress */}
                <section className="bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 sm:p-7 mb-9">
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
                        <div>
                            <h2 className="font-bold text-lg">
                                Overall Progress
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Every completed task brings you closer to your goal.
                            </p>
                        </div>

                        <span className="text-2xl font-extrabold text-emerald-400">
                            {progress}%
                        </span>
                    </div>

                    <div className="w-full bg-[#293a30] rounded-full h-3 overflow-hidden">
                        <div
                            className="bg-gradient-to-r from-emerald-500 to-teal-300 h-full rounded-full transition-all duration-700"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="flex justify-between mt-3 text-xs text-slate-500">
                        <span>{completedTasks} tasks completed</span>
                        <span>{pendingTasks} remaining</span>
                    </div>
                </section>

                {/* Add Manual Task */}
                <section className="bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 sm:p-7 mb-10">

                    <div className="flex justify-between items-center gap-3 mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                <Plus size={22} className="text-emerald-400" />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold">
                                    Add Manual Study Task
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Add a topic to your personal schedule.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowTaskForm(!showTaskForm)}
                            className="text-emerald-400 text-sm font-semibold hover:text-emerald-300"
                        >
                            {showTaskForm ? "Hide" : "Show"}
                        </button>
                    </div>

                    {showTaskForm && (
                        <form onSubmit={handleAddTask} className="space-y-5 animate-fade-in">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">
                                        Unit Name
                                    </label>
                                    <input
                                        required
                                        value={taskForm.unitName}
                                        onChange={(e) => setTaskForm({
                                            ...taskForm,
                                            unitName: e.target.value
                                        })}
                                        placeholder="e.g. Unit 1"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">
                                        Topic Name
                                    </label>
                                    <input
                                        required
                                        value={taskForm.topicName}
                                        onChange={(e) => setTaskForm({
                                            ...taskForm,
                                            topicName: e.target.value
                                        })}
                                        placeholder="e.g. Linear Regression"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">
                                        Study Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={taskForm.date}
                                        onChange={(e) => setTaskForm({
                                            ...taskForm,
                                            date: e.target.value
                                        })}
                                        className={`${inputClass} [color-scheme:dark]`}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">
                                        Estimated Hours
                                    </label>
                                    <input
                                        type="number"
                                        min="0.5"
                                        max="24"
                                        step="0.5"
                                        required
                                        value={taskForm.estimatedHours}
                                        onChange={(e) => setTaskForm({
                                            ...taskForm,
                                            estimatedHours: e.target.value
                                        })}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-slate-300 mb-2">
                                        Difficulty
                                    </label>
                                    <select
                                        value={taskForm.difficulty}
                                        onChange={(e) => setTaskForm({
                                            ...taskForm,
                                            difficulty: e.target.value
                                        })}
                                        className={inputClass}
                                    >
                                        <option>Easy</option>
                                        <option>Medium</option>
                                        <option>Hard</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={adding}
                                className="inline-flex items-center justify-center gap-2 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-[#102018] px-6 py-3 rounded-xl font-bold transition hover:-translate-y-0.5"
                            >
                                {adding ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Adding Task...
                                    </>
                                ) : (
                                    <>
                                        <Plus size={18} />
                                        Add Manual Task
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </section>

                {/* Daily Schedule */}
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-11 h-11 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                            <CalendarDays size={22} className="text-cyan-400" />
                        </div>

                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold">
                                Your Daily Schedule
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Your tasks, organized day by day.
                            </p>
                        </div>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="bg-[#18231e] border border-white/[0.06] rounded-2xl p-10 text-center">
                            <BookOpen
                                size={38}
                                className="mx-auto text-emerald-400"
                            />
                            <h3 className="text-lg font-bold mt-4">
                                No tasks scheduled yet
                            </h3>
                            <p className="text-slate-500 text-sm mt-2">
                                Add your first manual task to start building your schedule.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(groupedTasks)
                                .sort(([a], [b]) => a.localeCompare(b))
                                .map(([date, dayTasks], index) => (
                                    <div
                                        key={date}
                                        className="animate-slide-up bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 sm:p-6"
                                        style={{ animationDelay: `${index * 80}ms` }}
                                    >
                                        <div className="flex items-center gap-3 mb-5">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                                <CalendarDays
                                                    size={19}
                                                    className="text-emerald-400"
                                                />
                                            </div>

                                            <div>
                                                <h3 className="font-bold">
                                                    {new Date(date + "T00:00:00").toLocaleDateString(
                                                        "en-IN",
                                                        {
                                                            weekday: "long",
                                                            day: "numeric",
                                                            month: "long",
                                                            year: "numeric"
                                                        }
                                                    )}
                                                </h3>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {dayTasks.length} scheduled {dayTasks.length === 1 ? "task" : "tasks"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            {dayTasks.map((task) => (
                                                <div
                                                    key={task._id}
                                                    className={`bg-[#101a15] border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                                                        task.status === "completed"
                                                            ? "border-emerald-400/15"
                                                            : "border-white/[0.05] hover:border-emerald-400/20"
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-3 min-w-0">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleTask(task)}
                                                            disabled={updatingTaskId === task._id}
                                                            className="mt-0.5 shrink-0 text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
                                                            aria-label={`Mark ${task.topicName} ${task.status === "completed" ? "pending" : "completed"}`}
                                                        >
                                                            {updatingTaskId === task._id ? (
                                                                <Loader2 size={22} className="animate-spin" />
                                                            ) : task.status === "completed" ? (
                                                                <CheckCircle2 size={22} />
                                                            ) : (
                                                                <Circle size={22} />
                                                            )}
                                                        </button>

                                                        <div className="min-w-0">
                                                            <h4 className={`font-semibold text-sm sm:text-base ${
                                                                task.status === "completed"
                                                                    ? "line-through text-slate-500"
                                                                    : "text-white"
                                                            }`}>
                                                                {task.topicName}
                                                            </h4>

                                                            <p className="text-xs text-slate-400 mt-1">
                                                                {task.unitName}
                                                            </p>

                                                            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-500">
                                                                <span className="flex items-center gap-1">
                                                                    <Clock size={13} />
                                                                    {task.estimatedHours} hours
                                                                </span>

                                                                <span>•</span>

                                                                <span className="flex items-center gap-1">
                                                                    {task.source === "ai" ? (
                                                                        <Brain size={13} />
                                                                    ) : (
                                                                        <Pencil size={13} />
                                                                    )}
                                                                    {task.source === "ai" ? "AI Generated" : "Manual"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-2 flex-wrap pl-8 sm:pl-0">
                                                        <span className={`text-[10px] font-semibold px-3 py-1.5 rounded-full border ${
                                                            difficultyColors[task.difficulty] ||
                                                            "bg-slate-800 text-slate-300 border-white/5"
                                                        }`}>
                                                            {task.difficulty}
                                                        </span>

                                                        <span className={`text-[10px] font-semibold px-3 py-1.5 rounded-full ${
                                                            task.status === "completed"
                                                                ? "bg-emerald-400/10 text-emerald-300"
                                                                : "bg-amber-400/10 text-amber-300"
                                                        }`}>
                                                            {task.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    )}
                </section>

                {/* Footer */}
                <footer className="text-center text-slate-600 text-xs mt-12 pb-5">
                    © 2026 SyllabusAI · Smart Learning Powered by AI
                </footer>

            </div>
        </div>
    );
};

export default StudyPlanDetails;

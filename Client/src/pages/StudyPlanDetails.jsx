
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { auth } from "../services/firebase";

const API = "https://ai-syllabus-analyzer.onrender.com/api/study-plans";

const StudyPlanDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [plan, setPlan] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [adding, setAdding] = useState(false);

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

    // Mark task completed or pending
    const toggleTask = async (task) => {
        try {
            const token = await auth.currentUser.getIdToken();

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
        }
    };

    // Add manual task
    const handleAddTask = async (e) => {
        e.preventDefault();

        try {
            setAdding(true);
            setError("");

            const token = await auth.currentUser.getIdToken();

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
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading your study plan...
            </div>
        );
    }

    if (error && !plan) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-4 p-6">
                <p className="text-red-400">{error}</p>
                <button
                    onClick={() => navigate("/study-planner")}
                    className="bg-indigo-600 px-5 py-3 rounded-xl"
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

    const progress = tasks.length
        ? Math.round((completedTasks / tasks.length) * 100)
        : 0;

    const groupedTasks = tasks.reduce((groups, task) => {
        const date = new Date(task.date).toLocaleDateString("en-CA");

        if (!groups[date]) groups[date] = [];
        groups[date].push(task);

        return groups;
    }, {});

    const difficultyColors = {
        Easy: "text-green-400 bg-green-500/10",
        Medium: "text-yellow-400 bg-yellow-500/10",
        Hard: "text-red-400 bg-red-500/10"
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-5 md:p-10">

            <div className="max-w-6xl mx-auto">

                <button
                    onClick={() => navigate("/study-planner")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to Study Planner
                </button>

                {/* Header */}
                <div className="mb-8">
                    <p className="text-indigo-400 text-sm font-semibold mb-2">
                        YOUR PERSONAL STUDY ROADMAP
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold">
                        {plan.title}
                    </h1>

                    <p className="text-slate-400 mt-2">
                        {plan.dailyStudyHours} study hours per day
                        {" • "}
                        {plan.planningMethod.toUpperCase()} planning
                    </p>
                </div>

                {/* Progress cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-400 text-sm">Total Tasks</p>
                        <h2 className="text-3xl font-bold mt-2">
                            {tasks.length}
                        </h2>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-400 text-sm">Completed</p>
                        <h2 className="text-3xl font-bold text-green-400 mt-2">
                            {completedTasks}
                        </h2>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-400 text-sm">Progress</p>
                        <h2 className="text-3xl font-bold text-indigo-400 mt-2">
                            {progress}%
                        </h2>
                    </div>

                </div>

                {/* Progress bar */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-10">
                    <div className="flex justify-between mb-3">
                        <h3 className="font-semibold">Overall Progress</h3>
                        <span className="text-indigo-400">{progress}%</span>
                    </div>

                    <div className="w-full bg-slate-800 rounded-full h-3">
                        <div
                            className="bg-indigo-500 h-3 rounded-full transition-all"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Add manual task */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 mb-10">

                    <h2 className="text-xl font-bold mb-6">
                        + Add Manual Study Task
                    </h2>

                    <form onSubmit={handleAddTask} className="space-y-5">

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            <div>
                                <label className="block text-sm mb-2">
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
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm mb-2">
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
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm mb-2">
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
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm mb-2">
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
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm mb-2">
                                    Difficulty
                                </label>
                                <select
                                    value={taskForm.difficulty}
                                    onChange={(e) => setTaskForm({
                                        ...taskForm,
                                        difficulty: e.target.value
                                    })}
                                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 outline-none"
                                >
                                    <option>Easy</option>
                                    <option>Medium</option>
                                    <option>Hard</option>
                                </select>
                            </div>

                        </div>

                        {error && (
                            <p className="text-red-400 text-sm">{error}</p>
                        )}

                        <button
                            type="submit"
                            disabled={adding}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 px-6 py-3 rounded-xl font-medium"
                        >
                            {adding ? "Adding..." : "Add Manual Task"}
                        </button>

                    </form>
                </div>

                {/* Daily schedule */}
                <div>
                    <h2 className="text-2xl font-bold mb-6">
                        Your Daily Schedule
                    </h2>

                    {tasks.length === 0 ? (
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
                            No tasks yet. Add your first manual task above.
                        </div>
                    ) : (
                        <div className="space-y-6">

                            {Object.entries(groupedTasks)
                                .sort(([a], [b]) => a.localeCompare(b))
                                .map(([date, dayTasks]) => (

                                    <div
                                        key={date}
                                        className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                                    >

                                        <h3 className="font-bold text-lg mb-5">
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

                                        <div className="space-y-4">

                                            {dayTasks.map((task) => (

                                                <div
                                                    key={task._id}
                                                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                                >

                                                    <div className="flex items-start gap-3">

                                                        <input
                                                            type="checkbox"
                                                            checked={task.status === "completed"}
                                                            onChange={() => toggleTask(task)}
                                                            className="mt-1 w-5 h-5 accent-indigo-500"
                                                        />

                                                        <div>
                                                            <h4 className={`font-semibold ${
                                                                task.status === "completed"
                                                                    ? "line-through text-slate-500"
                                                                    : "text-white"
                                                            }`}>
                                                                {task.topicName}
                                                            </h4>

                                                            <p className="text-sm text-slate-400 mt-1">
                                                                {task.unitName}
                                                            </p>

                                                            <p className="text-xs text-slate-500 mt-2">
                                                                {task.estimatedHours} hours
                                                                {" • "}
                                                                {task.source === "ai"
                                                                    ? "AI Generated"
                                                                    : "Manual"}
                                                            </p>
                                                        </div>

                                                    </div>

                                                    <div className="flex items-center gap-2">

                                                        <span className={`text-xs px-3 py-1 rounded-full ${
                                                            difficultyColors[task.difficulty] ||
                                                            "bg-slate-800 text-slate-300"
                                                        }`}>
                                                            {task.difficulty}
                                                        </span>

                                                        <span className={`text-xs px-3 py-1 rounded-full ${
                                                            task.status === "completed"
                                                                ? "bg-green-500/10 text-green-400"
                                                                : "bg-yellow-500/10 text-yellow-400"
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

                </div>

            </div>
        </div>
    );
};

export default StudyPlanDetails;

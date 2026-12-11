
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";
import { CalendarDays, BookOpen, Clock, ArrowRight } from "lucide-react";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api/study-plans";

export default function MyStudyPlans() {
    const navigate = useNavigate();

    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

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
                    throw new Error(data.message || "Failed to load plans.");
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

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
            <div className="max-w-6xl mx-auto">

                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to Dashboard
                </button>

                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">
                            My Study Plans
                        </h1>
                        <p className="text-slate-400 mt-2">
                            Access your saved study schedules and progress.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/study-planner")}
                        className="bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg"
                    >
                        + Create New Plan
                    </button>
                </div>

                {loading ? (
                    <p className="text-slate-400">Loading your study plans...</p>
                ) : error ? (
                    <p className="text-red-400">{error}</p>
                ) : plans.length === 0 ? (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
                        <BookOpen size={45} className="mx-auto text-slate-500" />
                        <h2 className="text-xl font-semibold mt-4">
                            No study plans yet
                        </h2>
                        <p className="text-slate-400 mt-2">
                            Create your first personalized study plan.
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {plans.map((plan) => {
                            const completed = plan.tasks.filter(
                                task => task.status === "completed"
                            ).length;

                            const total = plan.tasks.length;

                            const progress = total
                                ? Math.round((completed / total) * 100)
                                : 0;

                            return (
                                <div
                                    key={plan._id}
                                    className="bg-slate-900 border border-slate-800 rounded-xl p-6"
                                >
                                    <h2 className="text-xl font-bold">
                                        {plan.title}
                                    </h2>

                                    <div className="flex items-center gap-2 text-slate-400 text-sm mt-4">
                                        <CalendarDays size={16} />
                                        {new Date(plan.startDate).toLocaleDateString()}
                                    </div>

                                    <div className="flex items-center gap-2 text-slate-400 text-sm mt-2">
                                        <Clock size={16} />
                                        {plan.dailyStudyHours} hours per day
                                    </div>

                                    <div className="mt-5">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span>Progress</span>
                                            <span>{progress}%</span>
                                        </div>

                                        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-500"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>

                                        <p className="text-slate-400 text-sm mt-2">
                                            {completed} of {total} tasks completed
                                        </p>
                                    </div>

                                    <button
                                        onClick={() =>
                                            navigate(`/study-planner/${plan._id}`)
                                        }
                                        className="w-full mt-5 bg-blue-600 hover:bg-blue-700 p-3 rounded-lg flex items-center justify-center gap-2"
                                    >
                                        Open Study Plan
                                        <ArrowRight size={18} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

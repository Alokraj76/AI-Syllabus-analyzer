
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { auth } from "../services/firebase";
import NotificationCenter from "../components/NotificationCenter";

import {
    LayoutDashboard,
    BookOpen,
    CalendarDays,
    BarChart3,
    Settings,
    LogOut,
    Clock,
    Target,
    CheckCircle,
    Sparkles,
    Plus,
    GraduationCap,
    Brain,
    ClipboardList
} from "lucide-react";

export default function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const { profile, user } = useAuth();

    const [analytics, setAnalytics] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);

    const todayTasks = analytics?.todayTasks || [];

    // Fetch dashboard analytics
    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const currentUser = auth.currentUser;

                if (!currentUser) {
                    return;
                }

                const token = await currentUser.getIdToken();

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
                        data.message || "Failed to load analytics"
                    );
                }

                setAnalytics(data.analytics);

            } catch (error) {
                console.error(
                    "Dashboard analytics error:",
                    error
                );
            } finally {
                setLoadingStats(false);
            }
        };

        fetchAnalytics();
    }, []);

    // Logout
    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const studentName =
        profile?.name || user?.displayName || "Student";

    // Sidebar menu
    const menuItems = [
        {
            name: "Dashboard",
            icon: LayoutDashboard,
            path: "/dashboard"
        },
        {
            name: "My Syllabus",
            icon: BookOpen,
            path: "/my-syllabi"
        },
        {
            name: "Study Planner",
            icon: CalendarDays,
            path: "/study-planner"
        },
        {
            name: "My Study Plans",
            icon: CalendarDays,
            path: "/my-study-plans"
        },
        {
            name: "AI Quiz Generator",
            icon: Brain,
            path: "/quiz-generator"
        },
        {
            name: "My Quizzes",
            icon: ClipboardList,
            path: "/my-quizzes"
        },
        {
            name: "Quiz Analytics",
            icon: BarChart3,
            path: "/quiz-analytics"
        },
        {
            name: "Analytics",
            icon: BarChart3,
            path: "/analytics"
        },
        {
            name: "Settings",
            icon: Settings,
            path: "/settings"
        }
    ];

    // Live statistics
    const stats = [
        {
            title: "Total Syllabi",
            value: loadingStats
                ? "..."
                : analytics?.totalSyllabi ?? 0,
            description: "Your uploaded syllabi",
            icon: BookOpen
        },
        {
            title: "Study Hours",
            value: loadingStats
                ? "..."
                : analytics?.totalStudyHours ?? 0,
            description: "Estimated hours completed",
            icon: Clock
        },
        {
            title: "Completed Topics",
            value: loadingStats
                ? "..."
                : analytics?.completedTasks ?? 0,
            description: "Keep making progress",
            icon: CheckCircle
        },
        {
            title: "Progress",
            value: loadingStats
                ? "..."
                : `${analytics?.completionPercentage ?? 0}%`,
            description: "Your learning progress",
            icon: Target
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white flex">

            {/* Sidebar */}
            <aside className="hidden md:flex w-64 bg-slate-900 border-r border-slate-800 flex-col p-5">

                <div className="flex items-center gap-3 mb-10">
                    <GraduationCap
                        size={32}
                        className="text-blue-500"
                    />

                    <h1 className="text-2xl font-bold">
                        Syllabus
                        <span className="text-blue-500">AI</span>
                    </h1>
                </div>

                <p className="text-slate-500 text-xs uppercase mb-4">
                    Menu
                </p>

                <nav className="space-y-2 flex-1">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        const isActive =
                            location.pathname === item.path ||
                            (
                                item.path === "/study-planner" &&
                                location.pathname.startsWith("/study-planner/")
                            ) ||
                            (
                                item.path === "/quiz-generator" &&
                                location.pathname.startsWith("/quiz/")
                            );

                        return (
                            <button
                                key={item.name}
                                onClick={() => navigate(item.path)}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition ${
                                    isActive
                                        ? "bg-blue-600 text-white"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                }`}
                            >
                                <Icon size={20} />
                                {item.name}
                            </button>
                        );
                    })}
                </nav>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 text-red-400 p-3 hover:bg-slate-800 rounded-lg"
                >
                    <LogOut size={20} />
                    Logout
                </button>

            </aside>

            {/* Main Content */}
            <main className="flex-1 p-5 md:p-8 overflow-y-auto">

                {/* Header */}
                <header className="flex flex-wrap justify-between items-center gap-4 mb-10">

                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold">
                            Welcome back, {studentName}! 👋
                        </h2>

                        <p className="text-slate-400 mt-2">
                            Let's make today productive.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        {/* Notification Center */}
                        <NotificationCenter />

                        {/* Add Syllabus */}
                        <button
                            onClick={() => navigate("/syllabus")}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-5 py-3 rounded-lg transition"
                        >
                            <Plus size={20} />
                            Add Syllabus
                        </button>

                    </div>

                </header>

                {/* AI Welcome Banner */}
                <section className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-2xl p-7 mb-8">

                    <div className="flex items-center gap-3 mb-3">
                        <Sparkles size={26} />

                        <h2 className="text-xl font-bold">
                            Your AI Learning Assistant
                        </h2>
                    </div>

                    <p className="text-blue-100 max-w-2xl">
                        Upload your syllabus and let AI break it into
                        manageable topics, personalized study schedules
                        and daily learning goals.
                    </p>

                    <button
                        onClick={() => navigate("/syllabus")}
                        className="mt-5 bg-white text-blue-700 px-5 py-2 rounded-lg font-semibold hover:bg-blue-50 transition"
                    >
                        Get Started
                    </button>

                </section>

                {/* Statistics */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-10">

                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="bg-slate-900 border border-slate-800 rounded-xl p-6"
                            >
                                <div className="flex justify-between items-center">

                                    <p className="text-slate-400">
                                        {stat.title}
                                    </p>

                                    <Icon
                                        size={23}
                                        className="text-blue-400"
                                    />

                                </div>

                                <h3 className="text-3xl font-bold mt-5">
                                    {stat.value}
                                </h3>

                                <p className="text-slate-500 text-sm mt-2">
                                    {stat.description}
                                </p>

                            </div>
                        );
                    })}

                </section>

                {/* Study Section */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Today's Study Plan */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">
                                Today's Study Plan
                            </h2>

                            <button
                                onClick={() => navigate("/study-planner")}
                                className="text-blue-400 text-sm hover:text-blue-300"
                            >
                                View Planner →
                            </button>
                        </div>

                        {loadingStats ? (
                            <div className="text-center py-10 text-slate-400">
                                Loading today's tasks...
                            </div>
                        ) : todayTasks.length > 0 ? (

                            <div className="space-y-4">
                                {todayTasks.map((task) => (
                                    <div
                                        key={task._id}
                                        className="bg-slate-800 p-4 rounded-lg"
                                    >
                                        <h3 className="font-semibold">
                                            {task.topicName}
                                        </h3>

                                        <p className="text-slate-400 text-sm mt-1">
                                            {task.unitName}
                                        </p>

                                        <div className="flex justify-between mt-3 text-sm">
                                            <span className="text-blue-400">
                                                {task.estimatedHours} hours
                                            </span>

                                            <span
                                                className={
                                                    task.status === "completed"
                                                        ? "text-green-400"
                                                        : "text-yellow-400"
                                                }
                                            >
                                                {task.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        ) : (

                            <div className="text-center py-10">

                                <CalendarDays
                                    size={48}
                                    className="mx-auto text-slate-600"
                                />

                                <h3 className="text-lg font-semibold mt-4">
                                    No tasks scheduled for today
                                </h3>

                                <p className="text-slate-400 mt-2">
                                    Your scheduled study tasks will appear here.
                                </p>

                                <button
                                    onClick={() => navigate("/study-planner")}
                                    className="mt-5 bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg"
                                >
                                    Open Study Planner
                                </button>

                            </div>
                        )}

                    </div>

                    {/* Progress Section */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">
                                Your Progress
                            </h2>

                            <button
                                onClick={() => navigate("/analytics")}
                                className="text-blue-400 text-sm hover:text-blue-300"
                            >
                                View Analytics →
                            </button>
                        </div>

                        <div className="text-center py-10">

                            <Target
                                size={48}
                                className="mx-auto text-slate-600"
                            />

                            <h3 className="text-lg font-semibold mt-4">
                                {loadingStats
                                    ? "Loading progress..."
                                    : `${analytics?.completionPercentage ?? 0}% Completed`
                                }
                            </h3>

                            <p className="text-slate-400 mt-2">
                                {analytics?.completedTasks ?? 0} completed out of{" "}
                                {analytics?.totalTasks ?? 0} tasks.
                            </p>

                            <div className="w-full max-w-sm mx-auto bg-slate-700 rounded-full h-3 mt-5">
                                <div
                                    className="bg-blue-500 h-3 rounded-full transition-all duration-500"
                                    style={{
                                        width: `${analytics?.completionPercentage ?? 0}%`
                                    }}
                                />
                            </div>

                            <button
                                onClick={() => navigate("/analytics")}
                                className="mt-5 bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg"
                            >
                                Open Analytics
                            </button>

                        </div>

                    </div>

                </section>

                {/* Footer */}
                <footer className="text-center text-slate-600 mt-12 text-sm">
                    © 2026 SyllabusAI | Smart Learning Powered by AI
                </footer>

            </main>

        </div>
    );
}

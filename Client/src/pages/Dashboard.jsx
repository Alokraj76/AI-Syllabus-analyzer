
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
    ClipboardList,
    ArrowUpRight,
    Menu,
    X,
    TrendingUp
} from "lucide-react";

export default function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const { profile, user } = useAuth();

    const [analytics, setAnalytics] = useState(null);
    const [loadingStats, setLoadingStats] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const todayTasks = analytics?.todayTasks || [];

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const currentUser = auth.currentUser;

                if (!currentUser) return;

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
                console.error("Dashboard analytics error:", error);
            } finally {
                setLoadingStats(false);
            }
        };

        fetchAnalytics();
    }, []);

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

    const firstName = studentName.split(" ")[0];

    const menuItems = [
        { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
        { name: "My Syllabus", icon: BookOpen, path: "/my-syllabi" },
        { name: "Study Planner", icon: CalendarDays, path: "/study-planner" },
        { name: "My Study Plans", icon: CalendarDays, path: "/my-study-plans" },
        { name: "AI Quiz Generator", icon: Brain, path: "/quiz-generator" },
        { name: "My Quizzes", icon: ClipboardList, path: "/my-quizzes" },
        { name: "Quiz Analytics", icon: BarChart3, path: "/quiz-analytics" },
        { name: "Analytics", icon: TrendingUp, path: "/analytics" },
        { name: "Settings", icon: Settings, path: "/settings" }
    ];

    const isActive = (path) => {
        return (
            location.pathname === path ||
            (path === "/study-planner" &&
                location.pathname.startsWith("/study-planner/")) ||
            (path === "/quiz-generator" &&
                location.pathname.startsWith("/quiz/"))
        );
    };

    const goTo = (path) => {
        navigate(path);
        setMobileMenuOpen(false);
    };

    const stats = [
        {
            title: "Total Syllabi",
            value: loadingStats ? "..." : analytics?.totalSyllabi ?? 0,
            description: "Your uploaded syllabi",
            icon: BookOpen,
            accent: "text-emerald-400",
            iconBg: "bg-emerald-400/10"
        },
        {
            title: "Study Hours",
            value: loadingStats ? "..." : analytics?.totalStudyHours ?? 0,
            description: "Estimated hours completed",
            icon: Clock,
            accent: "text-cyan-400",
            iconBg: "bg-cyan-400/10"
        },
        {
            title: "Completed Topics",
            value: loadingStats ? "..." : analytics?.completedTasks ?? 0,
            description: "Keep making progress",
            icon: CheckCircle,
            accent: "text-green-400",
            iconBg: "bg-green-400/10"
        },
        {
            title: "Overall Progress",
            value: loadingStats
                ? "..."
                : `${analytics?.completionPercentage ?? 0}%`,
            description: "Your learning journey",
            icon: Target,
            accent: "text-teal-400",
            iconBg: "bg-teal-400/10"
        }
    ];

    const completion = Math.min(
        100,
        Math.max(0, analytics?.completionPercentage ?? 0)
    );

    const SidebarContent = () => (
        <>
            <div className="flex items-center gap-3 px-2 mb-10">
                <div className="w-11 h-11 rounded-2xl bg-emerald-400/15 border border-emerald-400/20 flex items-center justify-center">
                    <GraduationCap size={27} className="text-emerald-400" />
                </div>
                <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-white">
                        Syllabus<span className="text-emerald-400">AI</span>
                    </h1>
                    <p className="text-[10px] uppercase tracking-[2px] text-slate-500">
                        Smart learning
                    </p>
                </div>
            </div>

            <p className="text-[10px] uppercase tracking-[2px] font-bold text-slate-500 px-3 mb-3">
                Workspace
            </p>

            <nav className="space-y-1.5 flex-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);

                    return (
                        <button
                            key={item.name}
                            onClick={() => goTo(item.path)}
                            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                                active
                                    ? "bg-emerald-400/10 text-emerald-300 border border-emerald-400/15 shadow-[inset_3px_0_0_#34d399]"
                                    : "text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
                            }`}
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                            {active && (
                                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            )}
                        </button>
                    );
                })}
            </nav>

            <div className="mt-8 p-4 rounded-2xl bg-emerald-400/[0.06] border border-emerald-400/10">
                <div className="flex items-center gap-2 text-emerald-300 mb-2">
                    <Sparkles size={16} />
                    <span className="text-xs font-semibold">Study smarter</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                    Small steps every day lead to big achievements.
                </p>
            </div>

            <button
                onClick={handleLogout}
                className="flex items-center gap-3 text-red-400 hover:text-red-300 hover:bg-red-400/10 p-3 rounded-xl mt-5 transition w-full text-sm"
            >
                <LogOut size={19} />
                Logout
            </button>
        </>
    );

    return (
        <div className="min-h-screen bg-[#101714] text-slate-100 flex ambient-background">

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-64 shrink-0 bg-[#141e19]/90 border-r border-white/[0.06] flex-col p-5 min-h-screen">
                <SidebarContent />
            </aside>

            {/* Mobile Navigation */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 md:hidden">
                    <button
                        aria-label="Close menu"
                        onClick={() => setMobileMenuOpen(false)}
                        className="absolute inset-0 bg-black/70"
                    />
                    <aside className="relative w-[280px] max-w-[85vw] h-full bg-[#141e19] border-r border-white/10 p-5 flex flex-col overflow-y-auto animate-slide-up">
                        <div className="flex justify-end mb-3">
                            <button
                                onClick={() => setMobileMenuOpen(false)}
                                className="p-2 rounded-lg hover:bg-white/10"
                                aria-label="Close navigation"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-9 overflow-y-auto">

                {/* Header */}
                <header className="flex flex-wrap justify-between items-center gap-4 mb-8">

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="md:hidden p-2.5 rounded-xl bg-[#1b2922] border border-white/10 text-slate-300"
                            aria-label="Open navigation"
                        >
                            <Menu size={21} />
                        </button>

                        <div>
                            <p className="text-xs text-emerald-400 font-semibold tracking-wide mb-1">
                                YOUR LEARNING SPACE
                            </p>
                            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                Welcome back, {firstName}! <span>👋</span>
                            </h2>
                            <p className="text-slate-400 text-sm mt-1">
                                Every small step takes you closer to your goals.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <NotificationCenter />

                        <button
                            onClick={() => navigate("/syllabus")}
                            className="flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-[#102018] font-bold px-4 sm:px-5 py-3 rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/10 hover:-translate-y-0.5 text-sm"
                        >
                            <Plus size={19} />
                            <span>Add Syllabus</span>
                        </button>
                    </div>
                </header>

                {/* Welcome Banner */}
                <section className="relative overflow-hidden rounded-3xl p-6 sm:p-8 mb-8 border border-emerald-300/15 bg-gradient-to-br from-[#173d2c] via-[#174331] to-[#12251c] shadow-xl shadow-black/20">

                    <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
                    <div className="absolute right-20 bottom-[-100px] w-52 h-52 rounded-full bg-teal-300/10 blur-3xl pointer-events-none" />

                    <div className="relative z-10 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-300/10 border border-emerald-200/15 text-emerald-200 text-xs font-semibold mb-5">
                            <Sparkles size={14} />
                            AI-POWERED LEARNING
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                            Turn your syllabus into
                            <span className="text-emerald-300"> success.</span>
                        </h2>

                        <p className="text-emerald-50/70 text-sm sm:text-base leading-relaxed mt-3 max-w-xl">
                            Upload your syllabus and let AI break it into manageable
                            topics, personalized study schedules and daily learning goals.
                        </p>

                        <button
                            onClick={() => navigate("/syllabus")}
                            className="mt-6 inline-flex items-center gap-2 bg-emerald-300 hover:bg-emerald-200 text-[#102018] font-bold px-5 py-3 rounded-xl transition-all hover:-translate-y-0.5"
                        >
                            Get Started
                            <ArrowUpRight size={18} />
                        </button>
                    </div>

                    <div className="hidden lg:flex absolute right-12 top-1/2 -translate-y-1/2 w-36 h-36 rounded-full border border-emerald-200/20 bg-emerald-200/[0.06] items-center justify-center">
                        <div className="w-24 h-24 rounded-full border border-emerald-200/30 bg-emerald-200/10 flex items-center justify-center animate-float">
                            <GraduationCap size={52} className="text-emerald-200" />
                        </div>
                    </div>
                </section>

                {/* Statistics */}
                <section className="mb-9">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-lg font-bold">Your Overview</h2>
                            <p className="text-xs text-slate-500 mt-1">
                                A snapshot of your learning activity
                            </p>
                        </div>
                        <span className="text-xs text-emerald-400 flex items-center gap-1">
                            <TrendingUp size={14} />
                            Live statistics
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    style={{ animationDelay: `${index * 100}ms` }}
                                    className="animate-slide-up group bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 hover:border-emerald-400/25 hover:bg-[#1b2a22] transition-all duration-300 hover:-translate-y-1 shadow-lg shadow-black/10"
                                >
                                    <div className="flex justify-between items-center">
                                        <p className="text-sm text-slate-400">
                                            {stat.title}
                                        </p>
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
                                            <Icon size={20} className={stat.accent} />
                                        </div>
                                    </div>

                                    <h3 className="text-3xl font-extrabold tracking-tight mt-5">
                                        {stat.value}
                                    </h3>

                                    <p className="text-xs text-slate-500 mt-2">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Study Section */}
                <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">

                    {/* Today's Study Plan */}
                    <div className="bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/10">

                        <div className="flex justify-between items-center gap-3 mb-6">
                            <div>
                                <h2 className="text-lg font-bold">
                                    Today's Study Plan
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Stay consistent with your goals
                                </p>
                            </div>

                            <button
                                onClick={() => navigate("/study-planner")}
                                className="text-emerald-400 text-xs font-semibold hover:text-emerald-300 transition whitespace-nowrap"
                            >
                                View Planner →
                            </button>
                        </div>

                        {loadingStats ? (
                            <div className="text-center py-12 text-slate-400 text-sm">
                                <div className="w-7 h-7 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                Loading today's tasks...
                            </div>
                        ) : todayTasks.length > 0 ? (
                            <div className="space-y-3">
                                {todayTasks.map((task) => (
                                    <div
                                        key={task._id}
                                        className="bg-[#202e26] border border-white/[0.04] p-4 rounded-xl hover:border-emerald-400/20 transition"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="font-semibold text-sm">
                                                    {task.topicName}
                                                </h3>
                                                <p className="text-slate-500 text-xs mt-1">
                                                    {task.unitName}
                                                </p>
                                            </div>

                                            <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${
                                                task.status === "completed"
                                                    ? "bg-emerald-400/10 text-emerald-300"
                                                    : "bg-amber-400/10 text-amber-300"
                                            }`}>
                                                {task.status}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 mt-4 text-xs text-slate-400">
                                            <Clock size={14} className="text-emerald-400" />
                                            {task.estimatedHours} hours
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <div className="w-16 h-16 rounded-2xl bg-emerald-400/10 flex items-center justify-center mx-auto">
                                    <CalendarDays size={30} className="text-emerald-400" />
                                </div>

                                <h3 className="text-base font-semibold mt-4">
                                    No tasks scheduled for today
                                </h3>

                                <p className="text-slate-500 text-sm mt-2 max-w-xs mx-auto">
                                    Your scheduled study tasks will appear here.
                                </p>

                                <button
                                    onClick={() => navigate("/study-planner")}
                                    className="mt-5 bg-emerald-400 hover:bg-emerald-300 text-[#102018] font-bold px-4 py-2.5 rounded-xl text-sm transition"
                                >
                                    Open Study Planner
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Progress Section */}
                    <div className="bg-[#18231e] border border-white/[0.06] rounded-2xl p-5 sm:p-6 shadow-lg shadow-black/10">

                        <div className="flex justify-between items-center gap-3 mb-6">
                            <div>
                                <h2 className="text-lg font-bold">Your Progress</h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Keep moving forward
                                </p>
                            </div>

                            <button
                                onClick={() => navigate("/analytics")}
                                className="text-emerald-400 text-xs font-semibold hover:text-emerald-300 transition whitespace-nowrap"
                            >
                                View Analytics →
                            </button>
                        </div>

                        <div className="text-center py-6">
                            <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                                <svg
                                    viewBox="0 0 120 120"
                                    className="w-full h-full -rotate-90"
                                >
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="49"
                                        fill="none"
                                        stroke="#293a30"
                                        strokeWidth="10"
                                    />
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="49"
                                        fill="none"
                                        stroke="#34d399"
                                        strokeWidth="10"
                                        strokeLinecap="round"
                                        strokeDasharray={`${2 * Math.PI * 49}`}
                                        strokeDashoffset={`${
                                            2 * Math.PI * 49 * (1 - completion / 100)
                                        }`}
                                        className="transition-all duration-1000"
                                    />
                                </svg>

                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-3xl font-extrabold">
                                        {loadingStats ? "..." : `${completion}%`}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-widest text-slate-500 mt-1">
                                        Completed
                                    </span>
                                </div>
                            </div>

                            <h3 className="text-base font-semibold mt-5">
                                {loadingStats
                                    ? "Loading progress..."
                                    : "You're making progress!"}
                            </h3>

                            <p className="text-slate-500 text-sm mt-2">
                                {analytics?.completedTasks ?? 0} completed out of{" "}
                                {analytics?.totalTasks ?? 0} tasks.
                            </p>

                            <div className="mt-6 bg-[#24342a] rounded-full h-2 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-emerald-500 to-teal-300 h-full rounded-full transition-all duration-1000"
                                    style={{ width: `${completion}%` }}
                                />
                            </div>

                            <button
                                onClick={() => navigate("/analytics")}
                                className="mt-6 w-full bg-white/[0.04] border border-white/[0.08] hover:border-emerald-400/30 hover:bg-emerald-400/10 text-emerald-300 font-semibold px-5 py-3 rounded-xl transition text-sm"
                            >
                                Explore Your Analytics
                                <ArrowUpRight size={16} className="inline ml-2" />
                            </button>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="text-center text-slate-600 mt-12 pb-5 text-xs">
                    © 2026 SyllabusAI · Smart Learning Powered by AI
                </footer>
            </main>
        </div>
    );
}


import { Link } from "react-router-dom";
import {
    BookOpen,
    Sparkles,
    Brain,
    CalendarDays,
    ChartNoAxesCombined,
    ArrowRight,
    CheckCircle2,
    Upload,
    Target,
    Clock,
    Menu,
    X,
    GraduationCap,
    ShieldCheck,
    Zap
} from "lucide-react";
import { useState } from "react";

const features = [
    {
        icon: BookOpen,
        title: "AI Syllabus Analysis",
        description:
            "Upload PDF, DOCX or enter your syllabus manually. Let AI break it into organized topics and units.",
        color: "text-emerald-400",
        bg: "bg-emerald-400/10"
    },
    {
        icon: CalendarDays,
        title: "Smart Study Planner",
        description:
            "Generate personalized study schedules based on your syllabus, available hours and learning goals.",
        color: "text-cyan-400",
        bg: "bg-cyan-400/10"
    },
    {
        icon: Brain,
        title: "AI Quiz Generator",
        description:
            "Test your knowledge with AI-generated quizzes, instant scoring and detailed explanations.",
        color: "text-violet-400",
        bg: "bg-violet-400/10"
    },
    {
        icon: ChartNoAxesCombined,
        title: "Progress Analytics",
        description:
            "Understand your learning progress, quiz performance and study habits through analytics.",
        color: "text-amber-400",
        bg: "bg-amber-400/10"
    }
];

const steps = [
    {
        number: "01",
        icon: Upload,
        title: "Upload Your Syllabus",
        description: "Upload a PDF, DOCX or enter your syllabus manually."
    },
    {
        number: "02",
        icon: Sparkles,
        title: "Let AI Organize It",
        description: "AI analyzes your syllabus and organizes topics into a clear structure."
    },
    {
        number: "03",
        icon: Target,
        title: "Study Smarter",
        description: "Follow your personalized plan, practice quizzes and track progress."
    }
];

function Landing() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="min-h-screen bg-[#101714] text-white overflow-hidden">

            {/* Ambient background */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden">
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]" />
                <div className="absolute top-[35%] -right-40 w-96 h-96 bg-teal-500/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-green-500/5 rounded-full blur-[120px]" />
            </div>

            {/* Navbar */}
            <header className="relative z-20 border-b border-white/5 bg-[#101714]/80 backdrop-blur-xl">
                <nav className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">

                    <Link to="/" className="flex items-center gap-3" onClick={closeMenu}>
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/20 flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-emerald-400" />
                        </div>

                        <span className="text-xl font-bold tracking-tight">
                            Syllabus<span className="text-emerald-400">AI</span>
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8 text-sm text-gray-300">
                        <a href="#features" className="hover:text-emerald-400 transition">
                            Features
                        </a>
                        <a href="#how-it-works" className="hover:text-emerald-400 transition">
                            How It Works
                        </a>
                        <a href="#about" className="hover:text-emerald-400 transition">
                            About
                        </a>
                    </div>

                    <div className="hidden md:flex items-center gap-3">
                        <Link
                            to="/login"
                            className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-200 hover:text-emerald-400 transition"
                        >
                            Login
                        </Link>

                        <Link
                            to="/register"
                            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#07150F] text-sm font-semibold transition shadow-lg shadow-emerald-500/20"
                        >
                            Get Started <ArrowRight className="inline w-4 h-4 ml-1" />
                        </Link>
                    </div>

                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-white/5"
                        aria-label="Toggle navigation"
                    >
                        {menuOpen
                            ? <X className="w-6 h-6" />
                            : <Menu className="w-6 h-6" />
                        }
                    </button>
                </nav>

                {menuOpen && (
                    <div className="md:hidden border-t border-white/5 bg-[#142019] px-5 py-5 space-y-4 animate-fade-in">
                        <a href="#features" onClick={closeMenu} className="block text-gray-300 hover:text-emerald-400">Features</a>
                        <a href="#how-it-works" onClick={closeMenu} className="block text-gray-300 hover:text-emerald-400">How It Works</a>
                        <a href="#about" onClick={closeMenu} className="block text-gray-300 hover:text-emerald-400">About</a>

                        <div className="flex gap-3 pt-2">
                            <Link to="/login" onClick={closeMenu} className="flex-1 text-center border border-white/10 rounded-xl py-3">
                                Login
                            </Link>
                            <Link to="/register" onClick={closeMenu} className="flex-1 text-center bg-emerald-500 text-[#07150F] font-semibold rounded-xl py-3">
                                Get Started
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            <main className="relative z-10">

                {/* Hero */}
                <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-20 pb-24 lg:pt-28 lg:pb-32">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">

                        <div className="animate-slide-up">
                            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 mb-7">
                                <Sparkles className="w-4 h-4 text-emerald-400" />
                                <span className="text-sm text-emerald-300 font-medium">
                                    AI-Powered Smart Learning
                                </span>
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
                                Your Syllabus.
                                <br />
                                Your Goals.
                                <br />
                                <span className="gradient-text">
                                    Your AI Study Partner.
                                </span>
                            </h1>

                            <p className="mt-7 text-gray-400 text-base sm:text-lg leading-relaxed max-w-xl">
                                Turn complex syllabi into organized study plans.
                                Generate AI quizzes, track your progress and make
                                every study session count with SyllabusAI.
                            </p>

                            <div className="mt-9 flex flex-col sm:flex-row gap-4">
                                <Link
                                    to="/register"
                                    className="inline-flex justify-center items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-7 py-4 text-[#07150F] font-bold shadow-lg shadow-emerald-500/20 transition hover:-translate-y-1"
                                >
                                    Start Learning Free
                                    <ArrowRight className="w-5 h-5" />
                                </Link>

                                <a
                                    href="#features"
                                    className="inline-flex justify-center items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-7 py-4 text-white font-semibold transition"
                                >
                                    Explore Features
                                </a>
                            </div>

                            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-400">
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    AI-powered learning
                                </span>
                                <span className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    Personalized planning
                                </span>
                            </div>
                        </div>

                        {/* Dashboard preview */}
                        <div className="relative animate-fade-in">
                            <div className="absolute inset-0 bg-emerald-500/10 blur-[90px] rounded-full" />

                            <div className="relative glass-panel rounded-3xl border border-emerald-400/15 p-5 sm:p-7 shadow-2xl shadow-black/30">

                                <div className="flex items-center justify-between mb-7">
                                    <div>
                                        <p className="text-sm text-gray-400">Welcome back!</p>
                                        <h3 className="text-xl font-bold mt-1">Your Study Overview</h3>
                                    </div>
                                    <div className="w-11 h-11 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                                        <GraduationCap className="w-6 h-6 text-emerald-400" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/[0.04] border border-white/5 rounded-2xl p-4">
                                        <div className="flex items-center justify-between">
                                            <BookOpen className="w-5 h-5 text-emerald-400" />
                                            <span className="text-xs text-gray-500">Learning</span>
                                        </div>
                                        <h3 className="text-3xl font-bold mt-4">12</h3>
                                        <p className="text-xs text-gray-400 mt-1">Topics organized</p>
                                    </div>

                                    <div className="bg-white/[0.04] border border-white/5 rounded-2xl p-4">
                                        <div className="flex items-center justify-between">
                                            <Target className="w-5 h-5 text-cyan-400" />
                                            <span className="text-xs text-gray-500">Performance</span>
                                        </div>
                                        <h3 className="text-3xl font-bold mt-4">85%</h3>
                                        <p className="text-xs text-gray-400 mt-1">Illustrative progress</p>
                                    </div>
                                </div>

                                <div className="mt-5 bg-white/[0.04] border border-white/5 rounded-2xl p-5">
                                    <div className="flex justify-between items-center mb-4">
                                        <div>
                                            <h4 className="font-semibold">Weekly Study Progress</h4>
                                            <p className="text-xs text-gray-500 mt-1">Example dashboard preview</p>
                                        </div>
                                        <ChartNoAxesCombined className="w-5 h-5 text-emerald-400" />
                                    </div>

                                    <div className="flex items-end justify-between gap-3 h-28">
                                        {[45, 65, 50, 85, 60, 95, 75].map((height, index) => (
                                            <div key={index} className="flex-1 h-full flex items-end">
                                                <div
                                                    className="w-full rounded-t-lg bg-gradient-to-t from-emerald-600 to-emerald-300 opacity-80"
                                                    style={{ height: `${height}%` }}
                                                />
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex justify-between text-xs text-gray-500 mt-3">
                                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                                            <span key={day}>{day}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-500/10 border border-emerald-400/10 p-4">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                                        <Zap className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Keep your learning on track</p>
                                        <p className="text-xs text-gray-400 mt-1">Your next study session awaits.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section id="features" className="scroll-mt-24 py-24 border-t border-white/5 bg-white/[0.015]">
                    <div className="max-w-7xl mx-auto px-5 sm:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-14">
                            <span className="text-emerald-400 text-sm font-semibold uppercase tracking-widest">
                                Powerful Features
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-bold mt-4">
                                Everything You Need to
                                <span className="gradient-text"> Study Smarter</span>
                            </h2>
                            <p className="text-gray-400 mt-4 leading-relaxed">
                                One platform to organize your syllabus, plan your
                                preparation and measure your learning progress.
                            </p>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {features.map((feature, index) => {
                                const Icon = feature.icon;

                                return (
                                    <div
                                        key={feature.title}
                                        className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-emerald-400/30 transition duration-300 hover:-translate-y-2 animate-slide-up"
                                        style={{ animationDelay: `${index * 100}ms` }}
                                    >
                                        <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5`}>
                                            <Icon className={`w-6 h-6 ${feature.color}`} />
                                        </div>

                                        <h3 className="text-lg font-bold mb-3">
                                            {feature.title}
                                        </h3>

                                        <p className="text-sm text-gray-400 leading-relaxed">
                                            {feature.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section id="how-it-works" className="scroll-mt-24 py-24">
                    <div className="max-w-7xl mx-auto px-5 sm:px-8">
                        <div className="text-center max-w-2xl mx-auto mb-16">
                            <span className="text-emerald-400 text-sm font-semibold uppercase tracking-widest">
                                Simple Process
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-bold mt-4">
                                Three Steps to Smarter Learning
                            </h2>
                            <p className="text-gray-400 mt-4">
                                Start with your syllabus and let SyllabusAI help
                                organize your learning journey.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {steps.map((step, index) => {
                                const Icon = step.icon;

                                return (
                                    <div key={step.number} className="relative text-center">
                                        <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center">
                                            <Icon className="w-7 h-7 text-emerald-400" />
                                        </div>

                                        <span className="block text-emerald-400 text-sm font-bold mt-6">
                                            STEP {step.number}
                                        </span>

                                        <h3 className="text-xl font-bold mt-2">
                                            {step.title}
                                        </h3>

                                        <p className="text-gray-400 text-sm leading-relaxed mt-3 max-w-xs mx-auto">
                                            {step.description}
                                        </p>

                                        {index !== 2 && (
                                            <div className="hidden md:block absolute top-8 left-[70%] w-[60%] border-t border-dashed border-emerald-400/30" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* About */}
                <section id="about" className="scroll-mt-24 py-20 border-t border-white/5 bg-white/[0.015]">
                    <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
                        <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                            <GraduationCap className="w-8 h-8 text-emerald-400" />
                        </div>

                        <h2 className="text-3xl sm:text-4xl font-bold mt-6">
                            Make Every Study Session
                            <span className="gradient-text"> Count.</span>
                        </h2>

                        <p className="text-gray-400 max-w-2xl mx-auto mt-5 leading-relaxed">
                            SyllabusAI brings syllabus analysis, personalized
                            planning, AI-powered practice and progress tracking
                            together in one learning workspace.
                        </p>

                        <div className="mt-8 flex flex-wrap justify-center gap-5 text-sm text-gray-300">
                            <span className="flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                Personal learning workspace
                            </span>
                            <span className="flex items-center gap-2">
                                <Clock className="w-4 h-4 text-emerald-400" />
                                Learn at your own pace
                            </span>
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="py-20">
                    <div className="max-w-5xl mx-auto px-5 sm:px-8">
                        <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 via-[#172820] to-[#101714] p-8 sm:p-14 text-center">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-40 bg-emerald-400/10 blur-[80px]" />

                            <div className="relative">
                                <Sparkles className="w-9 h-9 text-emerald-400 mx-auto" />

                                <h2 className="text-3xl sm:text-4xl font-bold mt-6">
                                    Ready to Transform Your Learning?
                                </h2>

                                <p className="text-gray-300 mt-4 max-w-xl mx-auto">
                                    Start organizing your syllabus and build a
                                    smarter study routine with SyllabusAI.
                                </p>

                                <Link
                                    to="/register"
                                    className="inline-flex items-center gap-2 mt-8 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-7 py-4 text-[#07150F] font-bold transition hover:-translate-y-1"
                                >
                                    Get Started Now
                                    <ArrowRight className="w-5 h-5" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/5 py-8">
                <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row justify-between items-center gap-5">
                    <Link to="/" className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-emerald-400" />
                        <span className="font-bold">
                            Syllabus<span className="text-emerald-400">AI</span>
                        </span>
                    </Link>

                    <p className="text-xs text-gray-500 text-center">
                        © {new Date().getFullYear()} SyllabusAI. Learn smarter, achieve more.
                    </p>

                    <div className="flex gap-5 text-sm text-gray-400">
                        <Link to="/login" className="hover:text-emerald-400 transition">
                            Login
                        </Link>
                        <Link to="/register" className="hover:text-emerald-400 transition">
                            Register
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Landing;
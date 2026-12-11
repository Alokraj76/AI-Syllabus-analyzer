
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CalendarDays,
    Clock,
    Sparkles,
    Brain,
    Pencil,
    Layers,
    GraduationCap,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Target
} from "lucide-react";

const StudyPlanner = () => {
    const navigate = useNavigate();

    const [syllabi, setSyllabi] = useState([]);
    const [syllabusId, setSyllabusId] = useState("");
    const [dailyStudyHours, setDailyStudyHours] = useState(3);
    const [planningMethod, setPlanningMethod] = useState("both");
    const [startDate, setStartDate] = useState(
        new Date().toLocaleDateString("en-CA")
    );

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");

    const selectedSyllabus = syllabi.find(
        (item) => item._id === syllabusId
    );

    const today = new Date().toLocaleDateString("en-CA");

    // Fetch analyzed syllabi
    useEffect(() => {
        const fetchSyllabi = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(
                    "https://ai-syllabus-analyzer.onrender.com/api/syllabi",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch syllabi."
                    );
                }

                const analyzed = (data.syllabi || []).filter(
                    (item) =>
                        item.status === "completed" &&
                        item.breakdown
                );

                setSyllabi(analyzed);

                if (analyzed.length > 0) {
                    setSyllabusId(analyzed[0]._id);
                }

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSyllabi();
    }, []);

    // Generate study plan
    const handleGenerate = async () => {
        try {
            setError("");

            if (!syllabusId) {
                throw new Error("Please select a syllabus.");
            }

            if (!startDate || startDate < today) {
                throw new Error("Please select a valid study start date.");
            }

            setGenerating(true);

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please login first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(
                "https://ai-syllabus-analyzer.onrender.com/api/study-plans",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        syllabusId,
                        dailyStudyHours: Number(dailyStudyHours),
                        planningMethod,
                        startDate
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Study plan generation failed."
                );
            }

            navigate(`/study-planner/${data.studyPlan._id}`);

        } catch (err) {
            setError(err.message);
        } finally {
            setGenerating(false);
        }
    };

    const planningMethods = [
        {
            value: "ai",
            label: "AI Generated",
            description: "Let AI create your schedule.",
            icon: Brain
        },
        {
            value: "manual",
            label: "Manual",
            description: "Build your schedule yourself.",
            icon: Pencil
        },
        {
            value: "both",
            label: "AI + Manual",
            description: "Combine AI planning and flexibility.",
            icon: Layers
        }
    ];

    if (loading) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex items-center justify-center">
                <div className="text-center">
                    <Loader2
                        size={34}
                        className="text-emerald-400 animate-spin mx-auto mb-4"
                    />
                    <p className="text-slate-400 text-sm">
                        Preparing your study workspace...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101714] text-slate-100 ambient-background p-4 sm:p-6 lg:p-10">

            <div className="max-w-5xl mx-auto">

                {/* Back Navigation */}
                <button
                    onClick={() => navigate("/dashboard")}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-300 transition mb-8 text-sm"
                >
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </button>

                {/* Page Heading */}
                <div className="mb-9 animate-fade-in">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/15 text-emerald-300 text-xs font-semibold mb-4">
                        <Sparkles size={14} />
                        AI POWERED LEARNING
                    </div>

                    <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                        Create Your{" "}
                        <span className="text-emerald-400">
                            Study Plan
                        </span>
                    </h1>

                    <p className="text-slate-400 mt-3 max-w-2xl leading-relaxed">
                        Turn your syllabus into a structured learning journey.
                        Choose your preferences and let SyllabusAI organize your study routine.
                    </p>
                </div>

                {/* Intro Banner */}
                <div className="relative overflow-hidden rounded-2xl border border-emerald-400/15 bg-gradient-to-br from-[#173b2b] to-[#14271e] p-5 sm:p-6 mb-7">
                    <div className="absolute -right-12 -top-16 w-48 h-48 bg-emerald-400/10 blur-3xl rounded-full" />

                    <div className="relative flex items-center gap-4">
                        <div className="w-14 h-14 shrink-0 rounded-2xl bg-emerald-400/10 border border-emerald-300/20 flex items-center justify-center">
                            <GraduationCap
                                size={30}
                                className="text-emerald-300"
                            />
                        </div>

                        <div>
                            <h2 className="font-bold text-lg">
                                Your goals, your schedule.
                            </h2>
                            <p className="text-emerald-100/60 text-sm mt-1">
                                A little progress every day makes a big difference.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Form */}
                <div className="bg-[#18231e] border border-white/[0.07] rounded-3xl p-5 sm:p-8 shadow-xl shadow-black/10 space-y-9">

                    {/* Syllabus Selection */}
                    <section>
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                <BookOpen
                                    size={20}
                                    className="text-emerald-400"
                                />
                            </div>

                            <div>
                                <h2 className="font-bold text-base">
                                    Select Your Syllabus
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Choose an analyzed syllabus for your plan.
                                </p>
                            </div>
                        </div>

                        {syllabi.length > 0 ? (
                            <>
                                <select
                                    value={syllabusId}
                                    onChange={(e) => setSyllabusId(e.target.value)}
                                    className="w-full bg-[#101a15] border border-white/10 rounded-xl p-4 text-slate-200 outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10 transition cursor-pointer"
                                >
                                    <option value="">
                                        Choose a syllabus
                                    </option>

                                    {syllabi.map((item) => (
                                        <option
                                            key={item._id}
                                            value={item._id}
                                        >
                                            {item.breakdown?.subject || item.title}
                                        </option>
                                    ))}
                                </select>

                                {selectedSyllabus && (
                                    <div className="mt-4 flex items-center gap-3 bg-emerald-400/[0.06] border border-emerald-400/15 rounded-xl p-4 animate-fade-in">
                                        <CheckCircle2
                                            size={20}
                                            className="text-emerald-400 shrink-0"
                                        />

                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-emerald-200 truncate">
                                                {selectedSyllabus.breakdown?.subject ||
                                                    selectedSyllabus.title}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-1">
                                                Analyzed syllabus selected
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-5">
                                <p className="text-amber-300 text-sm font-medium">
                                    No analyzed syllabi found.
                                </p>
                                <p className="text-slate-400 text-xs mt-2">
                                    Analyze a syllabus before creating a study plan.
                                </p>
                                <button
                                    onClick={() => navigate("/syllabus")}
                                    className="mt-4 inline-flex items-center gap-2 text-emerald-300 text-sm font-semibold hover:text-emerald-200"
                                >
                                    Upload Syllabus
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                        )}
                    </section>

                    <div className="border-t border-white/[0.06]" />

                    {/* Daily Study Hours */}
                    <section>
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                                <Clock
                                    size={20}
                                    className="text-cyan-400"
                                />
                            </div>

                            <div>
                                <h2 className="font-bold text-base">
                                    Daily Study Hours
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    How much time can you study each day?
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                                <button
                                    key={hour}
                                    type="button"
                                    onClick={() => setDailyStudyHours(hour)}
                                    className={`rounded-xl py-3 border font-bold transition-all duration-200 hover:-translate-y-0.5 ${
                                        Number(dailyStudyHours) === hour
                                            ? "bg-emerald-400 text-[#102018] border-emerald-300 shadow-lg shadow-emerald-500/10"
                                            : "bg-[#101a15] text-slate-400 border-white/[0.07] hover:border-emerald-400/30 hover:text-emerald-300"
                                    }`}
                                >
                                    {hour}
                                    <span className="block text-[10px] font-medium mt-1">
                                        {hour === 1 ? "Hour" : "Hours"}
                                    </span>
                                </button>
                            ))}
                        </div>

                        <p className="text-xs text-slate-500 mt-3">
                            Selected:{" "}
                            <span className="text-emerald-300 font-semibold">
                                {dailyStudyHours} hours per day
                            </span>
                        </p>
                    </section>

                    <div className="border-t border-white/[0.06]" />

                    {/* Planning Method */}
                    <section>
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-purple-400/10 flex items-center justify-center">
                                <Brain
                                    size={20}
                                    className="text-purple-300"
                                />
                            </div>

                            <div>
                                <h2 className="font-bold text-base">
                                    Planning Method
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Choose how you want your schedule created.
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {planningMethods.map((method) => {
                                const Icon = method.icon;
                                const active =
                                    planningMethod === method.value;

                                return (
                                    <button
                                        key={method.value}
                                        type="button"
                                        onClick={() =>
                                            setPlanningMethod(method.value)
                                        }
                                        className={`relative text-left p-5 rounded-2xl border transition-all duration-200 hover:-translate-y-1 ${
                                            active
                                                ? "bg-emerald-400/[0.08] border-emerald-400/50 shadow-lg shadow-emerald-500/[0.05]"
                                                : "bg-[#101a15] border-white/[0.07] hover:border-emerald-400/25"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-4">
                                            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                                                active
                                                    ? "bg-emerald-400/15 text-emerald-300"
                                                    : "bg-white/[0.05] text-slate-400"
                                            }`}>
                                                <Icon size={22} />
                                            </div>

                                            {active && (
                                                <CheckCircle2
                                                    size={20}
                                                    className="text-emerald-400"
                                                />
                                            )}
                                        </div>

                                        <h3 className={`font-bold text-sm ${
                                            active
                                                ? "text-emerald-300"
                                                : "text-slate-200"
                                        }`}>
                                            {method.label}
                                        </h3>

                                        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                                            {method.description}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <div className="border-t border-white/[0.06]" />

                    {/* Start Date */}
                    <section>
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-xl bg-teal-400/10 flex items-center justify-center">
                                <CalendarDays
                                    size={20}
                                    className="text-teal-300"
                                />
                            </div>

                            <div>
                                <h2 className="font-bold text-base">
                                    Study Start Date
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Choose when you want to begin.
                                </p>
                            </div>
                        </div>

                        <input
                            type="date"
                            value={startDate}
                            min={today}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full bg-[#101a15] border border-white/10 rounded-xl p-4 text-slate-200 outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10 transition [color-scheme:dark]"
                        />
                    </section>

                    {/* Error */}
                    {error && (
                        <div className="flex items-start gap-3 bg-red-400/[0.07] border border-red-400/20 text-red-300 rounded-xl p-4 animate-fade-in">
                            <AlertCircle
                                size={19}
                                className="shrink-0 mt-0.5"
                            />
                            <p className="text-sm">{error}</p>
                        </div>
                    )}

                    {/* Generate Button */}
                    <div className="pt-2">
                        <button
                            onClick={handleGenerate}
                            disabled={
                                generating ||
                                syllabi.length === 0 ||
                                !syllabusId
                            }
                            className="w-full flex items-center justify-center gap-3 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 disabled:cursor-not-allowed text-[#102018] rounded-xl p-4 font-bold transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-emerald-500/10"
                        >
                            {generating ? (
                                <>
                                    <Loader2
                                        size={20}
                                        className="animate-spin"
                                    />
                                    Generating Your Study Plan...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={20} />
                                    Generate Study Plan
                                    <ArrowRight size={19} />
                                </>
                            )}
                        </button>

                        <p className="text-center text-xs text-slate-500 mt-4">
                            <Target size={13} className="inline mr-1" />
                            Your personalized learning journey starts here.
                        </p>
                    </div>

                </div>

                {/* Footer */}
                <footer className="text-center text-slate-600 text-xs mt-9 pb-5">
                    © 2026 SyllabusAI · Smart Learning Powered by AI
                </footer>

            </div>
        </div>
    );
};

export default StudyPlanner;

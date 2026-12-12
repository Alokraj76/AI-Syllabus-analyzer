
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { auth } from "../services/firebase";

import {
    ArrowLeft,
    BookOpen,
    ChevronDown,
    ChevronRight,
    Clock,
    Layers,
    Sparkles,
    GraduationCap,
    Brain,
    CheckCircle2,
    Loader2,
    FileText,
    Target
} from "lucide-react";

const SyllabusDetails = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { id } = useParams();

    const [syllabus, setSyllabus] = useState(
        location.state?.syllabus || null
    );

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedUnits, setExpandedUnits] = useState([0]);

    const breakdown = syllabus?.breakdown;

    // Fetch syllabus from MongoDB
    useEffect(() => {
        const fetchSyllabus = async () => {
            try {
                setLoading(true);
                setError("");

                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(
                    `https://ai-syllabus-analyzer.onrender.com/api/syllabi/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load syllabus."
                    );
                }

                setSyllabus(data.syllabus);

            } catch (err) {
                console.error("Fetch syllabus error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchSyllabus();
    }, [id]);

    // Expand or collapse units
    const toggleUnit = (index) => {
        setExpandedUnits((prev) =>
            prev.includes(index)
                ? prev.filter((item) => item !== index)
                : [...prev, index]
        );
    };

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-5">
                    <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
                </div>

                <h2 className="font-semibold text-lg">
                    Preparing Your Learning Roadmap
                </h2>

                <p className="text-slate-400 text-sm mt-2">
                    Loading your AI syllabus breakdown...
                </p>
            </div>
        );
    }

    // Error screen
    if (error) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex flex-col items-center justify-center gap-5 p-6">
                <div className="w-16 h-16 rounded-2xl bg-red-500/10 flex items-center justify-center">
                    <FileText className="w-8 h-8 text-red-400" />
                </div>

                <h2 className="text-2xl font-bold">
                    Unable to Load Syllabus
                </h2>

                <p className="text-red-300 text-center">
                    {error}
                </p>

                <button
                    onClick={() => navigate("/my-syllabi")}
                    className="bg-emerald-500 hover:bg-emerald-400 text-[#07150F] font-bold px-6 py-3 rounded-xl transition"
                >
                    Back to My Syllabi
                </button>
            </div>
        );
    }

    // No breakdown available
    if (!breakdown) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex flex-col items-center justify-center p-6">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-5">
                    <BookOpen className="w-8 h-8 text-emerald-400" />
                </div>

                <h2 className="text-2xl font-bold mb-3">
                    Syllabus Data Not Found
                </h2>

                <p className="text-slate-400 mb-6 text-center">
                    This syllabus does not have an AI breakdown yet.
                </p>

                <button
                    onClick={() => navigate("/my-syllabi")}
                    className="bg-emerald-500 hover:bg-emerald-400 text-[#07150F] font-bold px-6 py-3 rounded-xl transition"
                >
                    Back to My Syllabi
                </button>
            </div>
        );
    }

    const units = breakdown.units || [];

    const totalTopics = units.reduce(
        (total, unit) => total + (unit.topics?.length || 0),
        0
    );

    const totalSubtopics = units.reduce(
        (total, unit) =>
            total +
            (unit.topics || []).reduce(
                (sum, topic) => sum + (topic.subtopics?.length || 0),
                0
            ),
        0
    );

    const difficultyStyle = {
        Easy: "bg-emerald-500/10 text-emerald-400 border-emerald-400/20",
        Medium: "bg-amber-500/10 text-amber-400 border-amber-400/20",
        Hard: "bg-red-500/10 text-red-400 border-red-400/20"
    };

    const allExpanded = expandedUnits.length === units.length;

    const toggleAllUnits = () => {
        setExpandedUnits(
            allExpanded ? [] : units.map((_, index) => index)
        );
    };

    return (
        <div className="min-h-screen bg-[#101714] text-white px-4 py-6 md:px-8 md:py-10 relative overflow-hidden">

            {/* Ambient Background */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-500/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-6xl mx-auto relative z-10">

                {/* Back Button */}
                <button
                    onClick={() => navigate("/my-syllabi")}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 transition mb-8"
                >
                    <ArrowLeft size={18} />
                    Back to My Syllabi
                </button>

                {/* Hero Header */}
                <div className="glass-panel rounded-3xl border border-emerald-400/10 p-6 md:p-9 mb-8 animate-fade-in">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">

                        <div>
                            <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-400/20 rounded-full px-4 py-2 mb-5">
                                <Sparkles size={15} className="text-emerald-400" />
                                <span className="text-xs font-semibold tracking-wider text-emerald-300">
                                    AI SYLLABUS ANALYSIS
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">
                                {breakdown.subject || syllabus.title}
                            </h1>

                            <p className="text-slate-400 mt-3 max-w-2xl leading-relaxed">
                                Your syllabus has been successfully analyzed by AI.
                                Explore your organized units, topics and subtopics.
                            </p>
                        </div>

                        <div className="hidden md:flex w-20 h-20 shrink-0 rounded-3xl bg-emerald-500/10 border border-emerald-400/20 items-center justify-center">
                            <GraduationCap size={42} className="text-emerald-400" />
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">

                    <div className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-emerald-400/20 transition">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Total Units
                                </p>
                                <h2 className="text-3xl font-bold mt-2">
                                    {units.length}
                                </h2>
                            </div>

                            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <Layers className="text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-emerald-400/20 transition">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Total Topics
                                </p>
                                <h2 className="text-3xl font-bold mt-2">
                                    {totalTopics}
                                </h2>
                            </div>

                            <div className="w-11 h-11 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                                <BookOpen className="text-cyan-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-emerald-400/20 transition">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Subtopics
                                </p>
                                <h2 className="text-3xl font-bold mt-2">
                                    {totalSubtopics}
                                </h2>
                            </div>

                            <div className="w-11 h-11 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <Brain className="text-violet-400" />
                            </div>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-5 border border-white/5 hover:border-emerald-400/20 transition">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm text-slate-400">
                                    Study Hours
                                </p>
                                <h2 className="text-3xl font-bold mt-2">
                                    {breakdown.totalEstimatedHours ?? "N/A"}
                                </h2>
                            </div>

                            <div className="w-11 h-11 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                <Clock className="text-amber-400" />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Roadmap Heading */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Target className="w-5 h-5 text-emerald-400" />
                            <h2 className="text-2xl font-bold">
                                Your Learning Roadmap
                            </h2>
                        </div>

                        <p className="text-slate-400 text-sm">
                            Explore each unit and its topics.
                        </p>
                    </div>

                    <button
                        onClick={toggleAllUnits}
                        className="text-sm text-emerald-400 hover:text-emerald-300 font-semibold transition"
                    >
                        {allExpanded ? "Collapse All Units" : "Expand All Units"}
                    </button>
                </div>

                {/* Units */}
                <div className="space-y-5">

                    {units.map((unit, index) => {
                        const isExpanded = expandedUnits.includes(index);
                        const topics = unit.topics || [];

                        return (
                            <div
                                key={index}
                                className="glass-panel rounded-2xl border border-white/5 overflow-hidden transition-all duration-300 hover:border-emerald-400/20"
                            >

                                {/* Unit Header */}
                                <button
                                    onClick={() => toggleUnit(index)}
                                    aria-expanded={isExpanded}
                                    className="w-full flex items-center justify-between gap-4 p-5 md:p-7 text-left hover:bg-emerald-500/[0.03] transition"
                                >

                                    <div className="flex items-center gap-4 min-w-0">

                                        <div className="w-12 h-12 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-400/15 flex items-center justify-center">
                                            <BookOpen className="w-6 h-6 text-emerald-400" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-emerald-400 text-xs font-bold tracking-widest mb-1">
                                                UNIT {index + 1}
                                            </p>

                                            <h3 className="text-lg md:text-xl font-bold break-words">
                                                {unit.unitName}
                                            </h3>

                                            <p className="text-slate-400 text-sm mt-2">
                                                {topics.length} Topics
                                            </p>
                                        </div>

                                    </div>

                                    <div className="shrink-0 w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400">
                                        {isExpanded
                                            ? <ChevronDown size={21} className="text-emerald-400" />
                                            : <ChevronRight size={21} />
                                        }
                                    </div>

                                </button>

                                {/* Topics */}
                                {isExpanded && (
                                    <div className="border-t border-white/5 p-4 md:p-6 space-y-4 animate-fade-in">

                                        {topics.length === 0 ? (
                                            <p className="text-slate-400 text-sm">
                                                No topics available in this unit.
                                            </p>
                                        ) : (
                                            topics.map((topic, topicIndex) => (

                                                <div
                                                    key={topicIndex}
                                                    className="bg-[#101714]/80 border border-white/5 rounded-xl p-5 md:p-6 hover:border-emerald-400/15 transition"
                                                >

                                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                                                        <div className="flex items-start gap-3">
                                                            <div className="w-8 h-8 shrink-0 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 text-sm font-bold">
                                                                {topicIndex + 1}
                                                            </div>

                                                            <h4 className="font-semibold text-base md:text-lg leading-relaxed">
                                                                {topic.name}
                                                            </h4>
                                                        </div>

                                                        <div className="flex items-center gap-3 flex-wrap pl-11 md:pl-0">

                                                            <span
                                                                className={`text-xs px-3 py-1.5 rounded-full border font-medium ${
                                                                    difficultyStyle[topic.difficulty] ||
                                                                    "bg-white/5 text-slate-300 border-white/10"
                                                                }`}
                                                            >
                                                                {topic.difficulty || "Not specified"}
                                                            </span>

                                                            <span className="flex items-center gap-1.5 text-sm text-slate-400">
                                                                <Clock size={14} />
                                                                {topic.estimatedHours ?? "N/A"} hours
                                                            </span>

                                                        </div>

                                                    </div>

                                                    {/* Subtopics */}
                                                    {topic.subtopics?.length > 0 && (
                                                        <div className="mt-5 ml-0 md:ml-11">

                                                            <div className="flex items-center gap-2 mb-3">
                                                                <Sparkles size={14} className="text-emerald-400" />

                                                                <p className="text-sm text-slate-300 font-semibold">
                                                                    Subtopics
                                                                </p>

                                                                <span className="text-xs text-slate-500">
                                                                    ({topic.subtopics.length})
                                                                </span>
                                                            </div>

                                                            <ul className="space-y-3">
                                                                {topic.subtopics.map(
                                                                    (subtopic, subIndex) => (
                                                                        <li
                                                                            key={subIndex}
                                                                            className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed"
                                                                        >
                                                                            <CheckCircle2
                                                                                size={16}
                                                                                className="text-emerald-500 mt-0.5 shrink-0"
                                                                            />

                                                                            {subtopic}
                                                                        </li>
                                                                    )
                                                                )}
                                                            </ul>

                                                        </div>
                                                    )}

                                                </div>
                                            ))
                                        )}

                                    </div>
                                )}

                            </div>
                        );
                    })}

                </div>

                {/* Footer */}
                <div className="mt-10 glass-panel rounded-2xl border border-emerald-400/10 p-6 md:p-8 text-center">

                    <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                        <Sparkles className="w-6 h-6 text-emerald-400" />
                    </div>

                    <h3 className="text-xl font-bold mb-2">
                        Ready to Start Learning?
                    </h3>

                    <p className="text-slate-400 text-sm mb-6">
                        Your syllabus is organized. Now turn it into a structured study journey.
                    </p>

                    <button
                        onClick={() => navigate("/syllabus")}
                        className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-[#07150F] px-7 py-3 rounded-xl font-bold transition hover:-translate-y-0.5"
                    >
                        <Sparkles size={18} />
                        Analyze Another Syllabus
                    </button>

                </div>

            </div>
        </div>
    );
};

export default SyllabusDetails;

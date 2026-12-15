
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api";

const QuizGenerator = () => {
    const navigate = useNavigate();

    const [syllabi, setSyllabi] = useState([]);
    const [syllabusId, setSyllabusId] = useState("");
    const [selectedUnitIndex, setSelectedUnitIndex] = useState("all");

    const [topic, setTopic] = useState("General");
    const [difficulty, setDifficulty] = useState("Medium");
    const [questionCount, setQuestionCount] = useState(10);

    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState("");

    // Fetch analyzed syllabi
    useEffect(() => {
        const fetchSyllabi = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(`${API_URL}/syllabi`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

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

    // Selected syllabus
    const selectedSyllabus = syllabi.find(
        (item) => item._id === syllabusId
    );

    // Units from uploaded syllabus breakdown
    const availableUnits =
        selectedSyllabus?.breakdown?.units || [];

    const selectedUnit =
        selectedUnitIndex === "all"
            ? null
            : availableUnits[Number(selectedUnitIndex)];

    // Generate quiz
    const handleGenerate = async () => {
        try {
            setError("");

            if (!syllabusId) {
                throw new Error("Please select a syllabus.");
            }

            if (
                selectedUnitIndex !== "all" &&
                !selectedUnit
            ) {
                throw new Error("Please select a valid unit.");
            }

            setGenerating(true);

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please login first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(
                `${API_URL}/quizzes/generate`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        syllabusId,
                        topic: topic.trim() || "General",
                        difficulty,
                        questionCount: Number(questionCount),
                        selectedUnitIndex
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Quiz generation failed."
                );
            }

            navigate(`/quiz/${data.quiz._id}`);

        } catch (err) {
            setError(err.message);

        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen ambient-background flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin mb-5" />

                <p className="text-emerald-300 animate-pulse font-medium">
                    Loading your learning materials...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen ambient-background text-white px-4 py-6 md:px-8 md:py-10">

            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="mb-9 animate-fade-in">

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="text-slate-400 hover:text-emerald-300 transition mb-7 flex items-center gap-2 text-sm"
                    >
                        ← Back to Dashboard
                    </button>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                        <div>
                            <div className="flex items-center gap-3 mb-3">

                                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-2xl">
                                    🧠
                                </div>

                                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-400">
                                    AI Powered Learning
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                                AI Quiz <span className="gradient-text">Generator</span>
                            </h1>

                            <p className="text-slate-400 mt-3 max-w-xl">
                                Turn your syllabus into an interactive learning challenge.
                                Practice smarter and test your understanding.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate("/my-quizzes")}
                            className="border border-emerald-400/30 text-emerald-300 hover:bg-emerald-400/10 px-5 py-3 rounded-xl transition"
                        >
                            My Quizzes →
                        </button>

                    </div>
                </div>

                {/* Main Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                    {/* Quiz Configuration */}
                    <div className="lg:col-span-2 glass-panel rounded-3xl p-6 md:p-8 animate-slide-up">

                        <div className="mb-7">
                            <h2 className="text-xl font-bold">
                                Configure Your Quiz
                            </h2>

                            <p className="text-sm text-slate-400 mt-1">
                                Customize your practice session.
                            </p>
                        </div>

                        <div className="space-y-7">

                            {/* Syllabus Selection */}
                            <div>
                                <label className="block text-sm font-semibold mb-3">
                                    Select Your Syllabus
                                </label>

                                <select
                                    value={syllabusId}
                                    onChange={(e) => {
                                        setSyllabusId(e.target.value);
                                        setSelectedUnitIndex("all");
                                        setError("");
                                    }}
                                    className="w-full bg-[#101714] border border-white/10 rounded-xl p-4 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition"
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

                                {syllabi.length === 0 && (
                                    <div className="mt-3 bg-amber-400/10 border border-amber-400/20 rounded-xl p-4">

                                        <p className="text-amber-300 text-sm">
                                            No analyzed syllabi found. Analyze a syllabus first to generate a quiz.
                                        </p>

                                        <button
                                            onClick={() => navigate("/syllabus")}
                                            className="text-emerald-300 text-sm mt-3 hover:text-emerald-200"
                                        >
                                            Upload Syllabus →
                                        </button>

                                    </div>
                                )}

                                {selectedSyllabus && (
                                    <p className="text-xs text-emerald-400 mt-2">
                                        ✓ {availableUnits.length} units available
                                    </p>
                                )}
                            </div>

                            {/* Unit Selection */}
                            {selectedSyllabus && availableUnits.length > 0 && (
                                <div>
                                    <label className="block text-sm font-semibold mb-3">
                                        Select Unit
                                    </label>

                                    <select
                                        value={selectedUnitIndex}
                                        onChange={(e) => {
                                            setSelectedUnitIndex(e.target.value);
                                            setError("");
                                        }}
                                        className="w-full bg-[#101714] border border-white/10 rounded-xl p-4 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition"
                                    >
                                        <option value="all">
                                            All Units — Complete Syllabus
                                        </option>

                                        {availableUnits.map((unit, index) => (
                                            <option
                                                key={index}
                                                value={index}
                                            >
                                                {unit.unitName || `Unit ${index + 1}`}
                                            </option>
                                        ))}
                                    </select>

                                    {/* Selected Unit Preview */}
                                    <div className="mt-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">

                                        <p className="text-xs text-emerald-400 font-semibold mb-2">
                                            QUIZ CONTENT
                                        </p>

                                        <p className="text-sm text-white font-medium">
                                            {selectedUnit
                                                ? selectedUnit.unitName || `Unit ${Number(selectedUnitIndex) + 1}`
                                                : "Complete Syllabus"}
                                        </p>

                                        {selectedUnit?.topics && (
                                            <div className="mt-3">

                                                <p className="text-xs text-slate-400 mb-2">
                                                    Topics included:
                                                </p>

                                                <div className="flex flex-wrap gap-2">
                                                    {selectedUnit.topics.map((item, index) => (
                                                        <span
                                                            key={index}
                                                            className="text-xs px-2 py-1 rounded-lg bg-emerald-400/10 text-emerald-300 border border-emerald-400/10"
                                                        >
                                                            {item.name}
                                                        </span>
                                                    ))}
                                                </div>

                                            </div>
                                        )}

                                        {!selectedUnit && (
                                            <p className="text-xs text-slate-400 mt-1">
                                                Questions can cover all units in your uploaded syllabus.
                                            </p>
                                        )}

                                    </div>
                                </div>
                            )}

                            {/* Topic */}
                            <div>
                                <label className="block text-sm font-semibold mb-3">
                                    Quiz Topic
                                </label>

                                <input
                                    type="text"
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Enter a topic or type General"
                                    className="w-full bg-[#101714] border border-white/10 rounded-xl p-4 text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition"
                                />

                                <p className="text-xs text-slate-500 mt-2">
                                    Examples: Operating System, DBMS, Java or General.
                                </p>
                            </div>

                            {/* Difficulty */}
                            <div>
                                <label className="block text-sm font-semibold mb-3">
                                    Difficulty Level
                                </label>

                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        {
                                            name: "Easy",
                                            icon: "🌱",
                                            description: "Beginner"
                                        },
                                        {
                                            name: "Medium",
                                            icon: "⚡",
                                            description: "Intermediate"
                                        },
                                        {
                                            name: "Hard",
                                            icon: "🔥",
                                            description: "Advanced"
                                        }
                                    ].map((level) => (
                                        <button
                                            key={level.name}
                                            type="button"
                                            onClick={() => setDifficulty(level.name)}
                                            className={`p-4 rounded-xl border text-center transition-all duration-300 ${
                                                difficulty === level.name
                                                    ? "border-emerald-400 bg-emerald-400/10 text-emerald-300 shadow-lg shadow-emerald-500/5"
                                                    : "border-white/10 bg-[#101714] text-slate-400 hover:border-emerald-400/30"
                                            }`}
                                        >
                                            <span className="text-2xl block mb-2">
                                                {level.icon}
                                            </span>

                                            <span className="font-semibold block">
                                                {level.name}
                                            </span>

                                            <span className="text-xs opacity-70">
                                                {level.description}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Question Count */}
                            <div>
                                <label className="block text-sm font-semibold mb-3">
                                    Number of Questions
                                </label>

                                <div className="grid grid-cols-4 gap-3">
                                    {[5, 10, 15, 20].map((count) => (
                                        <button
                                            key={count}
                                            type="button"
                                            onClick={() => setQuestionCount(count)}
                                            className={`py-3 rounded-xl border font-semibold transition ${
                                                Number(questionCount) === count
                                                    ? "bg-emerald-400 text-slate-950 border-emerald-400"
                                                    : "bg-[#101714] border-white/10 text-slate-400 hover:border-emerald-400/40"
                                            }`}
                                        >
                                            {count}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-300">
                                    {error}
                                </div>
                            )}

                            {/* Generate Button */}
                            <button
                                onClick={handleGenerate}
                                disabled={
                                    generating ||
                                    syllabi.length === 0 ||
                                    !syllabusId
                                }
                                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center gap-3"
                            >
                                {generating ? (
                                    <>
                                        <span className="w-5 h-5 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                                        Generating Your Quiz...
                                    </>
                                ) : (
                                    <>
                                        Generate My Quiz
                                        <span className="text-xl">→</span>
                                    </>
                                )}
                            </button>

                        </div>
                    </div>

                    {/* Summary Sidebar */}
                    <div className="space-y-5 animate-slide-up">

                        <div className="glass-panel rounded-3xl p-6">

                            <div className="flex items-center justify-between mb-6">
                                <h2 className="font-bold text-lg">
                                    Quiz Summary
                                </h2>

                                <span className="text-2xl">📋</span>
                            </div>

                            <div className="space-y-5">

                                {/* Questions */}
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-sm text-slate-400">
                                            Questions
                                        </p>
                                        <p className="text-xs text-slate-600">
                                            Total questions
                                        </p>
                                    </div>

                                    <p className="text-2xl font-bold text-emerald-300">
                                        {questionCount}
                                    </p>
                                </div>

                                <div className="h-px bg-white/5" />

                                {/* Difficulty */}
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-sm text-slate-400">
                                            Difficulty
                                        </p>
                                        <p className="text-xs text-slate-600">
                                            Your challenge
                                        </p>
                                    </div>

                                    <span className="text-sm font-semibold text-emerald-300">
                                        {difficulty}
                                    </span>
                                </div>

                                <div className="h-px bg-white/5" />

                                {/* Generation */}
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-sm text-slate-400">
                                            Generation
                                        </p>
                                        <p className="text-xs text-slate-600">
                                            Powered by AI
                                        </p>
                                    </div>

                                    <span className="text-sm font-bold text-emerald-300">
                                        AI ✦
                                    </span>
                                </div>

                                <div className="h-px bg-white/5" />

                                {/* Selected Syllabus */}
                                <div>
                                    <p className="text-sm text-slate-400 mb-2">
                                        Selected Syllabus
                                    </p>

                                    <p className="text-sm font-semibold text-white break-words">
                                        {selectedSyllabus?.breakdown?.subject ||
                                            selectedSyllabus?.title ||
                                            "Not selected"}
                                    </p>
                                </div>

                                <div className="h-px bg-white/5" />

                                {/* Selected Unit */}
                                <div>
                                    <p className="text-sm text-slate-400 mb-2">
                                        Selected Unit
                                    </p>

                                    <p className="text-sm font-semibold text-emerald-300 break-words">
                                        {selectedUnit
                                            ? selectedUnit.unitName || `Unit ${Number(selectedUnitIndex) + 1}`
                                            : selectedSyllabus
                                                ? "All Units"
                                                : "Not selected"}
                                    </p>
                                </div>

                                {selectedUnit && (
                                    <div>
                                        <p className="text-sm text-slate-400 mb-2">
                                            Topics in Unit
                                        </p>

                                        <p className="text-sm text-white">
                                            {selectedUnit.topics?.length || 0} topics
                                        </p>
                                    </div>
                                )}

                            </div>
                        </div>

                        {/* Tips */}
                        <div className="rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/10 to-transparent p-6">

                            <div className="text-2xl mb-3">💡</div>

                            <h3 className="font-bold text-emerald-300 mb-2">
                                Learning Tip
                            </h3>

                            <p className="text-sm text-slate-400 leading-relaxed">
                                Start with Easy questions to strengthen your basics.
                                Gradually increase the difficulty as your understanding improves.
                            </p>

                        </div>

                        {/* Navigation */}
                        <button
                            onClick={() => navigate("/my-quizzes")}
                            className="w-full glass-panel rounded-xl p-4 text-slate-300 hover:text-emerald-300 hover:border-emerald-400/30 transition flex items-center justify-between"
                        >
                            <span>View Your Previous Quizzes</span>
                            <span>→</span>
                        </button>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default QuizGenerator;

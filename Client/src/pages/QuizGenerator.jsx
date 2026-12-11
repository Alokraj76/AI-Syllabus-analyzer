
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api";

const QuizGenerator = () => {
    const navigate = useNavigate();

    const [syllabi, setSyllabi] = useState([]);
    const [syllabusId, setSyllabusId] = useState("");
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

                const response = await fetch(
                    `${API_URL}/syllabi`,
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

    // Generate quiz
    const handleGenerate = async () => {
        try {
            setError("");

            if (!syllabusId) {
                throw new Error("Please select a syllabus.");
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
                        questionCount: Number(questionCount)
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
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading syllabi...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
            <div className="max-w-4xl mx-auto">

                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to Dashboard
                </button>

                <div className="mb-10">
                    <p className="text-indigo-400 font-medium mb-2">
                        AI POWERED LEARNING
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold mb-3">
                        AI Quiz Generator
                    </h1>

                    <p className="text-slate-400">
                        Test your knowledge with AI-generated questions
                        based on your uploaded syllabus.
                    </p>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-7">

                    {/* Select syllabus */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Select Your Syllabus
                        </label>

                        <select
                            value={syllabusId}
                            onChange={(e) => setSyllabusId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none focus:border-indigo-500"
                        >
                            <option value="">Choose a syllabus</option>

                            {syllabi.map((item) => (
                                <option key={item._id} value={item._id}>
                                    {item.breakdown?.subject || item.title}
                                </option>
                            ))}
                        </select>

                        {syllabi.length === 0 && (
                            <p className="text-yellow-400 text-sm mt-2">
                                No analyzed syllabi found. Analyze a syllabus first.
                            </p>
                        )}
                    </div>

                    {/* Topic */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Topic
                        </label>

                        <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="Enter topic or type General"
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none focus:border-indigo-500"
                        />

                        <p className="text-slate-500 text-xs mt-2">
                            Example: Operating System, DBMS, Java or General.
                        </p>
                    </div>

                    {/* Difficulty */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Difficulty Level
                        </label>

                        <div className="grid grid-cols-3 gap-3">
                            {["Easy", "Medium", "Hard"].map((level) => (
                                <button
                                    key={level}
                                    type="button"
                                    onClick={() => setDifficulty(level)}
                                    className={`p-4 rounded-xl border transition ${
                                        difficulty === level
                                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-400"
                                            : "border-slate-700 bg-slate-950 text-slate-300"
                                    }`}
                                >
                                    {level}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Question count */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Number of Questions
                        </label>

                        <select
                            value={questionCount}
                            onChange={(e) => setQuestionCount(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none focus:border-indigo-500"
                        >
                            {[5, 10, 15, 20].map((count) => (
                                <option key={count} value={count}>
                                    {count} Questions
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Quiz summary */}
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
                        <h3 className="font-semibold mb-3">
                            Quiz Summary
                        </h3>

                        <div className="grid grid-cols-3 gap-3 text-center">
                            <div>
                                <p className="text-indigo-400 font-bold text-xl">
                                    {questionCount}
                                </p>
                                <p className="text-slate-500 text-xs">
                                    Questions
                                </p>
                            </div>

                            <div>
                                <p className="text-indigo-400 font-bold text-xl">
                                    {difficulty}
                                </p>
                                <p className="text-slate-500 text-xs">
                                    Difficulty
                                </p>
                            </div>

                            <div>
                                <p className="text-indigo-400 font-bold text-xl">
                                    AI
                                </p>
                                <p className="text-slate-500 text-xs">
                                    Generated
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="text-red-400 text-sm">
                            {error}
                        </p>
                    )}

                    {/* Generate button */}
                    <button
                        onClick={handleGenerate}
                        disabled={generating || syllabi.length === 0}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-xl p-4 font-semibold transition"
                    >
                        {generating
                            ? "Generating Your Quiz..."
                            : "Generate Quiz →"}
                    </button>

                </div>
            </div>
        </div>
    );
};

export default QuizGenerator;

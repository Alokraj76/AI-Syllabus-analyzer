
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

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
                    throw new Error(data.message || "Failed to fetch syllabi.");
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
                        Study Planner
                    </h1>

                    <p className="text-slate-400">
                        Create a personalized study schedule using AI or plan manually.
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

                    {/* Daily hours */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Daily Study Hours
                        </label>

                        <select
                            value={dailyStudyHours}
                            onChange={(e) => setDailyStudyHours(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none"
                        >
                            {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                                <option key={hour} value={hour}>
                                    {hour} Hours Per Day
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Planning method */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Planning Method
                        </label>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                            {[
                                { value: "ai", label: "AI Generated" },
                                { value: "manual", label: "Manual" },
                                { value: "both", label: "AI + Manual" }
                            ].map((method) => (
                                <button
                                    key={method.value}
                                    type="button"
                                    onClick={() => setPlanningMethod(method.value)}
                                    className={`p-4 rounded-xl border transition ${
                                        planningMethod === method.value
                                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-400"
                                            : "border-slate-700 bg-slate-950 text-slate-300"
                                    }`}
                                >
                                    {method.label}
                                </button>
                            ))}

                        </div>
                    </div>

                    {/* Start date */}
                    <div>
                        <label className="block text-sm font-medium mb-3">
                            Study Start Date
                        </label>

                        <input
                            type="date"
                            value={startDate}
                            min={new Date().toLocaleDateString("en-CA")}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none"
                        />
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
                            ? "Generating Your Study Plan..."
                            : "Generate Study Plan →"}
                    </button>

                </div>

            </div>
        </div>
    );
};

export default StudyPlanner;


import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { auth } from "../services/firebase";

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
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mx-auto mb-4"></div>
                    <p className="text-slate-400">
                        Loading your AI breakdown...
                    </p>
                </div>
            </div>
        );
    }

    // Error screen
    if (error) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-5 p-6">
                <h2 className="text-2xl font-bold">
                    Unable to load syllabus
                </h2>

                <p className="text-red-400 text-center">
                    {error}
                </p>

                <button
                    onClick={() => navigate("/my-syllabi")}
                    className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl"
                >
                    Back to My Syllabi
                </button>
            </div>
        );
    }

    // No breakdown available
    if (!breakdown) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
                <h2 className="text-2xl font-bold mb-3">
                    Syllabus data not found
                </h2>

                <p className="text-slate-400 mb-6">
                    This syllabus does not have an AI breakdown yet.
                </p>

                <button
                    onClick={() => navigate("/my-syllabi")}
                    className="bg-indigo-600 px-6 py-3 rounded-xl hover:bg-indigo-700"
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

    const difficultyStyle = {
        Easy: "bg-green-500/10 text-green-400 border-green-500/20",
        Medium: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
        Hard: "bg-red-500/10 text-red-400 border-red-500/20"
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">

            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <button
                    onClick={() => navigate("/my-syllabi")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to My Syllabi
                </button>

                <div className="mb-8">

                    <p className="text-indigo-400 font-medium mb-2">
                        SYLLABUS AI ANALYSIS
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold mb-3">
                        {breakdown.subject || syllabus.title}
                    </h1>

                    <p className="text-slate-400">
                        Your syllabus has been successfully analyzed by AI.
                    </p>

                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-400 text-sm">
                            Total Units
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {units.length}
                        </h2>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-400 text-sm">
                            Total Topics
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {totalTopics}
                        </h2>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <p className="text-slate-400 text-sm">
                            Estimated Study Hours
                        </p>

                        <h2 className="text-3xl font-bold mt-2">
                            {breakdown.totalEstimatedHours ?? "N/A"}
                        </h2>
                    </div>

                </div>

                {/* Learning Roadmap */}
                <div className="mb-6">

                    <h2 className="text-2xl font-bold mb-2">
                        Your Learning Roadmap
                    </h2>

                    <p className="text-slate-400">
                        Explore each unit and its topics.
                    </p>

                </div>

                {/* Units */}
                <div className="space-y-5">

                    {units.map((unit, index) => (

                        <div
                            key={index}
                            className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden"
                        >

                            {/* Unit Header */}
                            <button
                                onClick={() => toggleUnit(index)}
                                className="w-full flex items-center justify-between p-6 text-left hover:bg-slate-800/50"
                            >

                                <div>

                                    <p className="text-indigo-400 text-sm mb-1">
                                        UNIT {index + 1}
                                    </p>

                                    <h3 className="text-xl font-semibold">
                                        {unit.unitName}
                                    </h3>

                                    <p className="text-slate-400 text-sm mt-2">
                                        {unit.topics?.length || 0} Topics
                                    </p>

                                </div>

                                <span className="text-2xl text-slate-400">
                                    {expandedUnits.includes(index) ? "−" : "+"}
                                </span>

                            </button>

                            {/* Topics */}
                            {expandedUnits.includes(index) && (

                                <div className="border-t border-slate-800 p-6 space-y-4">

                                    {unit.topics?.map((topic, topicIndex) => (

                                        <div
                                            key={topicIndex}
                                            className="bg-slate-950 border border-slate-800 rounded-xl p-5"
                                        >

                                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

                                                <h4 className="font-semibold text-lg">
                                                    {topic.name}
                                                </h4>

                                                <div className="flex items-center gap-3 flex-wrap">

                                                    <span
                                                        className={`text-xs px-3 py-1 rounded-full border ${
                                                            difficultyStyle[topic.difficulty] ||
                                                            "bg-slate-800 text-slate-300 border-slate-700"
                                                        }`}
                                                    >
                                                        {topic.difficulty || "Not specified"}
                                                    </span>

                                                    <span className="text-sm text-slate-400">
                                                        {topic.estimatedHours ?? "N/A"} hours
                                                    </span>

                                                </div>

                                            </div>

                                            {/* Subtopics */}
                                            {topic.subtopics?.length > 0 && (

                                                <div className="mt-4">

                                                    <p className="text-sm text-slate-400 mb-3">
                                                        Subtopics
                                                    </p>

                                                    <ul className="space-y-2">

                                                        {topic.subtopics.map(
                                                            (subtopic, subIndex) => (

                                                                <li
                                                                    key={subIndex}
                                                                    className="text-sm text-slate-300 flex gap-2"
                                                                >
                                                                    <span className="text-indigo-400">
                                                                        •
                                                                    </span>

                                                                    {subtopic}
                                                                </li>

                                                            )
                                                        )}

                                                    </ul>

                                                </div>

                                            )}

                                        </div>

                                    ))}

                                </div>

                            )}

                        </div>

                    ))}

                </div>

                {/* Footer */}
                <div className="mt-10 flex justify-center">

                    <button
                        onClick={() => navigate("/syllabus")}
                        className="bg-indigo-600 hover:bg-indigo-700 px-8 py-3 rounded-xl font-medium transition"
                    >
                        Analyze Another Syllabus
                    </button>

                </div>

            </div>

        </div>
    );
};

export default SyllabusDetails;

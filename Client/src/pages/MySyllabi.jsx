
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const API = "https://ai-syllabus-analyzer.onrender.com/api/syllabi";

const MySyllabi = () => {
    const navigate = useNavigate();

    const [syllabi, setSyllabi] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);

    const fetchSyllabi = async () => {
        try {
            setLoading(true);
            setError("");

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please login first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(API, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch syllabi.");
            }

            setSyllabi(data.syllabi || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSyllabi();
    }, []);

    const deleteSyllabus = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this syllabus?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please login first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(`${API}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Delete failed.");
            }

            setSyllabi((prev) =>
                prev.filter((item) => item._id !== id)
            );
        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const normalize = (value = "") =>
        String(value)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");

    const filteredSyllabi = useMemo(() => {
        const query = normalize(search);

        if (!query) return syllabi;

        return syllabi.filter((item) => {
            const searchableText = [
                item.title,
                item.originalFileName,
                item.breakdown?.subject,
                item.inputType
            ].map(normalize);

            return searchableText.some((text) =>
                text.includes(query)
            );
        });
    }, [syllabi, search]);

    const completedCount = syllabi.filter(
        (item) => item.status === "completed"
    ).length;

    const totalUnits = syllabi.reduce(
        (total, item) => total + (item.breakdown?.units?.length || 0),
        0
    );

    const totalHours = syllabi.reduce(
        (total, item) =>
            total + (item.breakdown?.totalEstimatedHours || 0),
        0
    );

    const getStatusStyle = (status) => {
        if (status === "completed") {
            return "bg-emerald-400/10 text-emerald-400 border-emerald-400/20";
        }

        if (status === "failed") {
            return "bg-red-400/10 text-red-400 border-red-400/20";
        }

        return "bg-amber-400/10 text-amber-400 border-amber-400/20";
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen ambient-background flex flex-col items-center justify-center text-white">
                <div className="w-12 h-12 border-4 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin mb-5" />
                <p className="text-emerald-300 font-medium animate-pulse">
                    Loading your learning library...
                </p>
            </div>
        );
    }

    return (
        <div className="min-h-screen ambient-background text-white px-4 py-6 md:px-8 md:py-10">

            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10 animate-fade-in">

                    <div>
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="text-sm text-slate-400 hover:text-emerald-300 transition mb-5 flex items-center gap-2"
                        >
                            <span>←</span> Back to Dashboard
                        </button>

                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-2xl">
                                📚
                            </div>

                            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-400">
                                Your Learning Library
                            </span>
                        </div>

                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                            My <span className="gradient-text">Syllabi</span>
                        </h1>

                        <p className="text-slate-400 mt-3 max-w-xl">
                            All your uploaded and AI-analyzed syllabi, organized in one place.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/syllabus")}
                        className="group bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-6 py-3.5 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20 hover:-translate-y-1 flex items-center justify-center gap-2"
                    >
                        <span className="text-xl group-hover:rotate-90 transition-transform">
                            +
                        </span>
                        Add New Syllabus
                    </button>

                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-9">

                    {[
                        {
                            label: "Total Syllabi",
                            value: syllabi.length,
                            icon: "📚"
                        },
                        {
                            label: "Successfully Analyzed",
                            value: completedCount,
                            icon: "✓"
                        },
                        {
                            label: "Total Units",
                            value: totalUnits,
                            icon: "📖"
                        },
                        {
                            label: "Estimated Study Hours",
                            value: totalHours,
                            icon: "⏱️"
                        }
                    ].map((stat, index) => (
                        <div
                            key={stat.label}
                            style={{ animationDelay: `${index * 100}ms` }}
                            className="glass-panel rounded-2xl p-5 hover:border-emerald-400/30 transition-all duration-300 hover:-translate-y-1 animate-slide-up"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-sm text-slate-400">
                                    {stat.label}
                                </p>
                                <span className="text-xl">{stat.icon}</span>
                            </div>

                            <h2 className="text-3xl font-bold text-white">
                                {stat.value}
                            </h2>
                        </div>
                    ))}

                </div>

                {/* Search and count */}
                <div className="glass-panel rounded-2xl p-4 md:p-5 mb-7">

                    <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">

                        <div className="relative flex-1">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-lg">
                                ⌕
                            </span>

                            <input
                                type="text"
                                placeholder="Search by subject, file name or input type..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full bg-[#101714] border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition"
                            />
                        </div>

                        <div className="text-sm text-slate-400 whitespace-nowrap">
                            Showing{" "}
                            <span className="text-emerald-400 font-semibold">
                                {filteredSyllabi.length}
                            </span>{" "}
                            of {syllabi.length} syllabi
                        </div>

                    </div>

                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl px-5 py-4 mb-6 flex items-center justify-between gap-3">
                        <span>{error}</span>
                        <button
                            onClick={() => setError("")}
                            className="text-red-300 hover:text-white"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Empty state */}
                {filteredSyllabi.length === 0 ? (

                    <div className="glass-panel rounded-3xl p-10 md:p-16 text-center animate-fade-in">

                        <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-4xl mb-6">
                            {search ? "🔍" : "📚"}
                        </div>

                        <h2 className="text-2xl font-bold mb-3">
                            {search ? "No matching syllabi" : "Your library is empty"}
                        </h2>

                        <p className="text-slate-400 max-w-md mx-auto mb-8">
                            {search
                                ? "Try another search term to find your syllabus."
                                : "Start building your learning library. Upload a syllabus and let AI organize your study journey."}
                        </p>

                        {search ? (
                            <button
                                onClick={() => setSearch("")}
                                className="border border-emerald-400/30 text-emerald-300 hover:bg-emerald-400/10 px-6 py-3 rounded-xl transition"
                            >
                                Clear Search
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate("/syllabus")}
                                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-7 py-3 rounded-xl transition hover:-translate-y-1"
                            >
                                + Upload Your First Syllabus
                            </button>
                        )}

                    </div>

                ) : (

                    /* Syllabus cards */
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

                        {filteredSyllabi.map((item, index) => (

                            <div
                                key={item._id}
                                style={{ animationDelay: `${index * 80}ms` }}
                                className="group glass-panel rounded-2xl p-6 hover:border-emerald-400/40 hover:-translate-y-1 transition-all duration-300 animate-slide-up"
                            >

                                <div className="flex items-start justify-between mb-6">

                                    <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                                        📘
                                    </div>

                                    <span className={`text-xs font-semibold capitalize px-3 py-1.5 rounded-full border ${getStatusStyle(item.status)}`}>
                                        {item.status || "processing"}
                                    </span>

                                </div>

                                <h2 className="text-xl font-bold text-white mb-2 break-words group-hover:text-emerald-300 transition-colors">
                                    {item.breakdown?.subject || item.title || "Untitled Syllabus"}
                                </h2>

                                <p className="text-xs text-slate-500 break-all mb-5">
                                    📄 {item.originalFileName || item.title || "Uploaded document"}
                                </p>

                                <div className="grid grid-cols-2 gap-3 mb-5">

                                    <div className="bg-[#101714]/80 border border-white/5 rounded-xl p-3">
                                        <p className="text-xs text-slate-500 mb-1">
                                            Units
                                        </p>
                                        <p className="text-lg font-bold text-emerald-300">
                                            {item.breakdown?.units?.length || 0}
                                        </p>
                                    </div>

                                    <div className="bg-[#101714]/80 border border-white/5 rounded-xl p-3">
                                        <p className="text-xs text-slate-500 mb-1">
                                            Study Hours
                                        </p>
                                        <p className="text-lg font-bold text-emerald-300">
                                            {item.breakdown?.totalEstimatedHours ?? 0}
                                        </p>
                                    </div>

                                </div>

                                <div className="flex items-center justify-between text-xs text-slate-500 border-t border-white/5 pt-4 mb-5">
                                    <span>📅 Added on</span>
                                    <span>{formatDate(item.createdAt)}</span>
                                </div>

                                <div className="flex gap-3">

                                    <button
                                        onClick={() =>
                                            navigate(`/syllabus/${item._id}`)
                                        }
                                        disabled={item.status !== "completed"}
                                        className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-slate-950 font-semibold px-3 py-2.5 rounded-xl text-sm transition-all"
                                    >
                                        View Breakdown
                                    </button>

                                    <button
                                        onClick={() => deleteSyllabus(item._id)}
                                        disabled={deletingId === item._id}
                                        className="border border-red-400/20 text-red-400 hover:bg-red-400/10 disabled:opacity-50 px-4 py-2.5 rounded-xl text-sm transition"
                                    >
                                        {deletingId === item._id ? "Deleting..." : "Delete"}
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

                {/* Footer */}
                <div className="mt-10 text-center text-xs text-slate-600">
                    Your learning journey, organized one syllabus at a time. 🌱
                </div>

            </div>
        </div>
    );
};

export default MySyllabi;

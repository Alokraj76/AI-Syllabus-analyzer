
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const MySyllabi = () => {
    const navigate = useNavigate();

    const [syllabi, setSyllabi] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    const fetchSyllabi = async () => {
        try {
            setLoading(true);
            setError("");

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
            const token = await auth.currentUser.getIdToken();

            const response = await fetch(
                `https://ai-syllabus-analyzer.onrender.com/api/syllabi/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Delete failed.");
            }

            setSyllabi((prev) =>
                prev.filter((item) => item._id !== id)
            );

        } catch (err) {
            setError(err.message);
        }
    };

    

const normalize = (value = "") =>
    String(value)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

const filteredSyllabi = syllabi.filter((item) => {
    const query = normalize(search);

    if (!query) return true;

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



    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading your syllabi...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">

            <div className="max-w-6xl mx-auto">

                <div className="flex flex-col md:flex-row justify-between gap-5 mb-10">

                    <div>
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="text-slate-400 hover:text-white mb-5"
                        >
                            ← Dashboard
                        </button>

                        <h1 className="text-3xl font-bold">
                            My Syllabi
                        </h1>

                        <p className="text-slate-400 mt-2">
                            Manage your uploaded and analyzed syllabi.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/syllabus")}
                        className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl h-fit"
                    >
                        + Add Syllabus
                    </button>

                </div>

                <input
                    type="text"
                    placeholder="Search your syllabi..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-5 py-4 mb-8 outline-none focus:border-indigo-500"
                />

                {error && (
                    <p className="text-red-400 mb-5">{error}</p>
                )}

                {filteredSyllabi.length === 0 ? (

                    <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl p-12">
                        <h2 className="text-xl font-semibold mb-3">
                            No syllabi found
                        </h2>

                        <p className="text-slate-400 mb-6">
                            Upload your first syllabus to get started.
                        </p>

                        <button
                            onClick={() => navigate("/syllabus")}
                            className="bg-indigo-600 px-6 py-3 rounded-xl"
                        >
                            Upload Syllabus
                        </button>
                    </div>

                ) : (

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                        {filteredSyllabi.map((item) => (

                            <div
                                key={item._id}
                                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-indigo-500/50 transition"
                            >

                                <div className="flex justify-between items-start mb-5">

                                    <div className="bg-indigo-500/10 text-indigo-400 p-3 rounded-xl">
                                        📚
                                    </div>

                                    <span className={`text-xs px-3 py-1 rounded-full ${
                                        item.status === "completed"
                                            ? "bg-green-500/10 text-green-400"
                                            : item.status === "failed"
                                            ? "bg-red-500/10 text-red-400"
                                            : "bg-yellow-500/10 text-yellow-400"
                                    }`}>
                                        {item.status}
                                    </span>

                                </div>

                                <h2 className="text-xl font-semibold mb-2 break-words">
                                    {item.breakdown?.subject || item.title}
                                </h2>
                                <p className="text-xs text-indigo-400 mb-3">
                                    File: {item.originalFileName || item.title}
                                </p>
                                <p className="text-sm text-slate-400 mb-5">
                                    {item.breakdown?.units?.length || 0} Units
                                    {" • "}
                                    {item.breakdown?.totalEstimatedHours ?? 0} Study Hours
                                </p>

                                <p className="text-xs text-slate-500 mb-5">
                                    {new Date(item.createdAt).toLocaleDateString()}
                                </p>

                                <div className="flex gap-3">

                                    <button
                                        onClick={() =>
                                            navigate(`/syllabus/${item._id}`)
                                        }
                                        disabled={item.status !== "completed"}
                                        className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 px-4 py-2 rounded-lg text-sm"
                                    >
                                        View Breakdown
                                    </button>

                                    <button
                                        onClick={() => deleteSyllabus(item._id)}
                                        className="border border-red-500/30 text-red-400 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm"
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>
        </div>
    );
};

export default MySyllabi;

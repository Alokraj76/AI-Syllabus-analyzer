
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth } from "../services/firebase";
import {
    UploadCloud,
    FileText,
    File,
    Sparkles,
    ArrowLeft,
    X,
    BookOpen
} from "lucide-react";

export default function Syllabus() {

    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("upload");
    const [file, setFile] = useState(null);
    const [manualText, setManualText] = useState("");
    const [error, setError] = useState("");

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];

        if (!selectedFile) return;

        const allowedTypes = [
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {
            setError("Only PDF and DOCX files are allowed.");
            setFile(null);
            e.target.value = "";
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("File size must be less than 10 MB.");
            setFile(null);
            e.target.value = "";
            return;
        }

        setError("");
        setFile(selectedFile);
    };

 
const handleSubmit = async () => {
    setError("");

    if (activeTab === "upload" && !file) {
        setError("Please select a PDF or DOCX file.");
        return;
    }

    if (activeTab === "manual" && manualText.trim().length < 20) {
        setError("Please enter at least 20 characters.");
        return;
    }

    try {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            throw new Error("Please login first.");
        }

        const token = await currentUser.getIdToken();
        const formData = new FormData();

        if (activeTab === "upload") {
            formData.append("file", file);
        } else {
            formData.append("manualText", manualText);
        }

        formData.append("title", file?.name || "My Syllabus");

        const response = await fetch(
            "https://ai-syllabus-analyzer.onrender.com/api/syllabi",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Upload failed.");
        }

        console.log("Saved syllabus:", data.syllabus);

        if (!data.syllabus?._id || !data.syllabus?.breakdown) {
            throw new Error(
                "AI breakdown was not returned by the server."
            );
        }

        navigate(`/syllabus/${data.syllabus._id}`, {
            state: {
                syllabus: data.syllabus
            }
        });

    } catch (error) {
        console.error("Syllabus upload error:", error);
        setError(error.message);
    }
};

    return (
        <div className="min-h-screen bg-slate-950 text-white p-5 md:p-10">

            <div className="max-w-5xl mx-auto">

                {/* Header */}

                <button
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
                >
                    <ArrowLeft size={19} />
                    Back to Dashboard
                </button>

                <div className="mb-8">

                    <div className="flex items-center gap-3 mb-3">
                        <BookOpen size={30} className="text-blue-500" />

                        <h1 className="text-3xl md:text-4xl font-bold">
                            Add Your Syllabus
                        </h1>
                    </div>

                    <p className="text-slate-400">
                        Upload your syllabus and let AI create your
                        personalized learning roadmap.
                    </p>

                </div>

                {/* AI Banner */}

                <div className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 rounded-2xl mb-8">

                    <div className="flex items-center gap-3 mb-3">

                        <Sparkles size={26} />

                        <h2 className="text-xl font-bold">
                            AI-Powered Syllabus Breakdown
                        </h2>

                    </div>

                    <p className="text-blue-100">
                        Gemini AI will analyze your syllabus and
                        organize it into chapters, topics and
                        manageable study tasks.
                    </p>

                </div>

                {/* Input Card */}

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

                    <h2 className="text-2xl font-semibold mb-2">
                        Choose Input Method
                    </h2>

                    <p className="text-slate-400 mb-7">
                        Select how you want to provide your syllabus.
                    </p>

                    {/* Tabs */}

                    <div className="grid grid-cols-2 gap-3 mb-8">

                        <button
                            onClick={() => {
                                setActiveTab("upload");
                                setError("");
                            }}
                            className={`p-4 rounded-xl border ${
                                activeTab === "upload"
                                ? "bg-blue-600 border-blue-500"
                                : "bg-slate-800 border-slate-700"
                            }`}
                        >
                            <UploadCloud className="mx-auto mb-2" size={25} />
                            Upload Document
                        </button>

                        <button
                            onClick={() => {
                                setActiveTab("manual");
                                setError("");
                            }}
                            className={`p-4 rounded-xl border ${
                                activeTab === "manual"
                                ? "bg-blue-600 border-blue-500"
                                : "bg-slate-800 border-slate-700"
                            }`}
                        >
                            <FileText className="mx-auto mb-2" size={25} />
                            Manual Text
                        </button>

                    </div>

                    {/* File Upload */}

                    {activeTab === "upload" && (

                        <div>

                            <label className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-2xl p-10 flex flex-col items-center text-center cursor-pointer transition">

                                <UploadCloud
                                    size={55}
                                    className="text-blue-400 mb-4"
                                />

                                <h3 className="text-xl font-semibold">
                                    Drop your syllabus here
                                </h3>

                                <p className="text-slate-400 mt-2">
                                    Or click to browse files
                                </p>

                                <p className="text-slate-500 text-sm mt-3">
                                    Supported formats: PDF, DOCX | Maximum 10 MB
                                </p>

                                <input
                                    type="file"
                                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />

                            </label>

                            {file && (

                                <div className="mt-5 bg-slate-800 p-4 rounded-xl flex items-center justify-between">

                                    <div className="flex items-center gap-3">

                                        <File size={30} className="text-blue-400" />

                                        <div>
                                            <p className="font-medium break-all">
                                                {file.name}
                                            </p>

                                            <p className="text-slate-400 text-sm">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>

                                    </div>

                                    <button
                                        onClick={() => setFile(null)}
                                        className="text-red-400"
                                    >
                                        <X size={22} />
                                    </button>

                                </div>

                            )}

                        </div>

                    )}

                    {/* Manual Text */}

                    {activeTab === "manual" && (

                        <div>

                            <label className="block text-slate-300 mb-3">
                                Enter your syllabus content
                            </label>

                            <textarea
                                value={manualText}
                                onChange={(e) => setManualText(e.target.value)}
                                placeholder={`Example:

Subject: Data Structures

Unit 1: Introduction to Data Structures
- Arrays
- Linked Lists
- Stacks
- Queues

Unit 2: Trees and Graphs
- Binary Trees
- Binary Search Trees
- Graph Traversal
- BFS and DFS`}
                                rows={12}
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-5 text-white outline-none focus:border-blue-500 resize-y"
                            />

                            <p className="text-slate-500 text-sm mt-2">
                                Characters: {manualText.length}
                            </p>

                        </div>

                    )}

                    {/* Error */}

                    {error && (

                        <div className="mt-5 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg">
                            {error}
                        </div>

                    )}

                    {/* Submit */}

                    <button
                        onClick={handleSubmit}
                        className="w-full mt-8 bg-blue-600 hover:bg-blue-700 p-4 rounded-xl font-semibold flex items-center justify-center gap-3 transition"
                    >
                        <Sparkles size={20} />
                        Analyze Syllabus with AI
                    </button>

                </div>

                <p className="text-center text-slate-600 mt-8 text-sm">
                    SyllabusAI – Learn Smarter, Not Harder.
                </p>

            </div>

        </div>
    );
}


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
    BookOpen,
    BrainCircuit,
    CheckCircle2,
    AlertCircle,
    Loader2,
    FileUp,
    ClipboardList,
    ShieldCheck,
    ArrowRight,
    FileCheck2
} from "lucide-react";

export default function Syllabus() {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("upload");
    const [file, setFile] = useState(null);
    const [manualText, setManualText] = useState("");
    const [error, setError] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    // Validate and select file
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

    // Analyze and submit syllabus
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
            setIsAnalyzing(true);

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
        } finally {
            setIsAnalyzing(false);
        }
    };

    const formatFileSize = (size) => {
        return size >= 1024 * 1024
            ? `${(size / 1024 / 1024).toFixed(2)} MB`
            : `${(size / 1024).toFixed(2)} KB`;
    };

    return (
        <div className="min-h-screen ambient-background text-white relative overflow-hidden">

            {/* Background Effects */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="relative max-w-6xl mx-auto px-4 md:px-8 py-7 md:py-10">

                {/* Back Button */}
                <button
                    onClick={() => navigate("/dashboard")}
                    className="group flex items-center gap-2 text-slate-400 hover:text-emerald-300 mb-8 transition"
                >
                    <ArrowLeft
                        size={19}
                        className="group-hover:-translate-x-1 transition-transform"
                    />
                    Back to Dashboard
                </button>

                {/* Page Heading */}
                <div className="mb-9 animate-fade-in">

                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <BookOpen
                                size={25}
                                className="text-emerald-400"
                            />
                        </div>

                        <span className="text-emerald-400 text-xs font-bold tracking-[0.2em] uppercase">
                            AI Learning Workspace
                        </span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold">
                        Add Your <span className="gradient-text">Syllabus</span>
                    </h1>

                    <p className="text-slate-400 mt-3 max-w-2xl leading-relaxed">
                        Upload your academic syllabus or enter it manually.
                        Let AI transform it into a structured learning roadmap.
                    </p>

                </div>

                {/* AI Banner */}
                <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-r from-[#173D2D] via-[#163326] to-[#18231E] p-6 md:p-8 mb-8">

                    <div className="absolute right-[-30px] top-[-70px] w-64 h-64 bg-emerald-400/10 rounded-full blur-3xl" />

                    <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">

                        <div className="max-w-2xl">

                            <div className="flex items-center gap-2 mb-4">
                                <Sparkles
                                    size={22}
                                    className="text-emerald-300"
                                />

                                <span className="text-emerald-300 text-xs font-bold tracking-wider uppercase">
                                    Powered by Gemini AI
                                </span>
                            </div>

                            <h2 className="text-2xl md:text-3xl font-bold">
                                Your Syllabus. Smarter Learning.
                            </h2>

                            <p className="text-emerald-100/70 text-sm md:text-base mt-3 leading-relaxed">
                                AI analyzes your syllabus and organizes
                                chapters, topics, and manageable study tasks
                                to help you plan your learning journey.
                            </p>

                        </div>

                        <div className="hidden md:flex w-24 h-24 rounded-3xl bg-emerald-400/10 border border-emerald-400/20 items-center justify-center shrink-0">
                            <BrainCircuit
                                size={52}
                                className="text-emerald-300"
                            />
                        </div>

                    </div>

                </div>

                {/* Steps */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

                    <div className="glass-panel rounded-2xl p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                            <FileUp size={20} className="text-emerald-400" />
                        </div>

                        <div>
                            <p className="text-white font-semibold text-sm">
                                01. Provide
                            </p>
                            <p className="text-slate-500 text-xs mt-1">
                                Upload or type syllabus
                            </p>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                            <BrainCircuit size={20} className="text-emerald-400" />
                        </div>

                        <div>
                            <p className="text-white font-semibold text-sm">
                                02. Analyze
                            </p>
                            <p className="text-slate-500 text-xs mt-1">
                                AI processes your syllabus
                            </p>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                            <ClipboardList size={20} className="text-emerald-400" />
                        </div>

                        <div>
                            <p className="text-white font-semibold text-sm">
                                03. Organize
                            </p>
                            <p className="text-slate-500 text-xs mt-1">
                                Get your learning roadmap
                            </p>
                        </div>
                    </div>

                </div>

                {/* Main Input Card */}
                <div className="glass-panel rounded-3xl p-5 md:p-8 animate-slide-up">

                    <div className="mb-7">
                        <h2 className="text-xl md:text-2xl font-bold">
                            Choose Input Method
                        </h2>

                        <p className="text-slate-400 text-sm mt-2">
                            How would you like to provide your syllabus?
                        </p>
                    </div>

                    {/* Tabs */}
                    <div className="grid grid-cols-2 gap-3 mb-8">

                        <button
                            type="button"
                            onClick={() => {
                                setActiveTab("upload");
                                setError("");
                            }}
                            disabled={isAnalyzing}
                            className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-4 rounded-2xl border transition-all duration-300 ${
                                activeTab === "upload"
                                    ? "bg-emerald-400/10 border-emerald-400/40 text-emerald-300 shadow-lg shadow-emerald-500/5"
                                    : "bg-[#101714] border-white/5 text-slate-400 hover:border-white/15"
                            }`}
                        >
                            <UploadCloud size={23} />

                            <span className="font-semibold text-sm">
                                Upload Document
                            </span>

                            {activeTab === "upload" && (
                                <CheckCircle2
                                    size={16}
                                    className="hidden sm:block"
                                />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setActiveTab("manual");
                                setError("");
                            }}
                            disabled={isAnalyzing}
                            className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-4 rounded-2xl border transition-all duration-300 ${
                                activeTab === "manual"
                                    ? "bg-emerald-400/10 border-emerald-400/40 text-emerald-300 shadow-lg shadow-emerald-500/5"
                                    : "bg-[#101714] border-white/5 text-slate-400 hover:border-white/15"
                            }`}
                        >
                            <FileText size={23} />

                            <span className="font-semibold text-sm">
                                Manual Text
                            </span>

                            {activeTab === "manual" && (
                                <CheckCircle2
                                    size={16}
                                    className="hidden sm:block"
                                />
                            )}
                        </button>

                    </div>

                    {/* File Upload */}
                    {activeTab === "upload" && (
                        <div className="animate-fade-in">

                            <label className={`group relative border-2 border-dashed rounded-3xl p-8 md:p-12 flex flex-col items-center text-center transition-all duration-300 ${
                                file
                                    ? "border-emerald-400/40 bg-emerald-400/[0.04]"
                                    : "border-white/10 hover:border-emerald-400/50 hover:bg-emerald-400/[0.02]"
                            } ${isAnalyzing ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>

                                <div className="w-20 h-20 rounded-3xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                                    {file ? (
                                        <FileCheck2
                                            size={38}
                                            className="text-emerald-400"
                                        />
                                    ) : (
                                        <UploadCloud
                                            size={38}
                                            className="text-emerald-400"
                                        />
                                    )}
                                </div>

                                <h3 className="text-lg md:text-xl font-bold text-white">
                                    {file ? "Document Selected" : "Upload Your Syllabus"}
                                </h3>

                                <p className="text-slate-400 text-sm mt-2">
                                    {file
                                        ? "Your document is ready for AI analysis."
                                        : "Click here to browse and select your document."
                                    }
                                </p>

                                <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
                                    <span className="px-3 py-1.5 rounded-lg bg-red-400/10 border border-red-400/20 text-red-300 text-xs font-semibold">
                                        PDF
                                    </span>

                                    <span className="px-3 py-1.5 rounded-lg bg-blue-400/10 border border-blue-400/20 text-blue-300 text-xs font-semibold">
                                        DOCX
                                    </span>
                                </div>

                                <p className="text-slate-500 text-xs mt-4">
                                    Maximum file size: 10 MB
                                </p>

                                <input
                                    type="file"
                                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                    onChange={handleFileChange}
                                    disabled={isAnalyzing}
                                    className="hidden"
                                />

                            </label>

                            {/* Selected File */}
                            {file && (
                                <div className="mt-5 bg-[#101714] border border-emerald-400/20 p-4 rounded-2xl flex items-center justify-between gap-3 animate-fade-in">

                                    <div className="flex items-center gap-3 min-w-0">

                                        <div className="w-12 h-12 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                                            <File
                                                size={24}
                                                className="text-emerald-400"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="font-semibold text-white text-sm break-all">
                                                {file.name}
                                            </p>

                                            <p className="text-slate-500 text-xs mt-1">
                                                {formatFileSize(file.size)}
                                                {" · "}
                                                {file.type === "application/pdf" ? "PDF Document" : "Word Document"}
                                            </p>
                                        </div>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setFile(null)}
                                        disabled={isAnalyzing}
                                        className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition shrink-0"
                                        aria-label="Remove selected file"
                                    >
                                        <X size={19} />
                                    </button>

                                </div>
                            )}

                        </div>
                    )}

                    {/* Manual Text */}
                    {activeTab === "manual" && (
                        <div className="animate-fade-in">

                            <div className="flex items-center justify-between gap-3 mb-3">
                                <label className="text-white font-semibold text-sm">
                                    Enter Your Syllabus Content
                                </label>

                                <span className={`text-xs ${
                                    manualText.length >= 20
                                        ? "text-emerald-400"
                                        : "text-slate-500"
                                }`}>
                                    {manualText.length} characters
                                </span>
                            </div>

                            <div className="relative">
                                <textarea
                                    value={manualText}
                                    onChange={(e) => setManualText(e.target.value)}
                                    disabled={isAnalyzing}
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
- BFS and DFS

Unit 3: Sorting and Searching
- Bubble Sort
- Merge Sort
- Quick Sort`}
                                    rows={13}
                                    className="w-full bg-[#101714] border border-white/10 rounded-2xl p-5 text-white text-sm leading-relaxed placeholder:text-slate-600 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 resize-y transition"
                                />

                                <div className="absolute bottom-4 right-4 text-slate-600">
                                    <FileText size={20} />
                                </div>
                            </div>

                            <p className="text-slate-500 text-xs mt-3">
                                Provide at least 20 characters. Include subject names, units, and topics for better organization.
                            </p>

                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="mt-6 flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-xl animate-fade-in">
                            <AlertCircle
                                size={19}
                                className="shrink-0 mt-0.5"
                            />
                            <p className="text-sm break-words">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Analyze Button */}
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isAnalyzing}
                        className="group w-full mt-8 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 p-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all duration-300 hover:shadow-xl hover:shadow-emerald-500/20"
                    >
                        {isAnalyzing ? (
                            <>
                                <Loader2
                                    size={21}
                                    className="animate-spin"
                                />
                                Analyzing Your Syllabus...
                            </>
                        ) : (
                            <>
                                <Sparkles size={21} />
                                Analyze Syllabus with AI
                                <ArrowRight
                                    size={19}
                                    className="group-hover:translate-x-1 transition-transform"
                                />
                            </>
                        )}
                    </button>

                    <p className="text-center text-slate-500 text-xs mt-4">
                        Your syllabus will be processed by AI to generate a structured breakdown.
                    </p>

                </div>

                {/* Bottom Note */}
                <div className="flex flex-wrap items-center justify-center gap-2 mt-8 text-slate-600 text-xs">
                    <ShieldCheck size={15} className="text-emerald-500" />
                    Secure upload
                    <span>•</span>
                    AI-powered analysis
                    <span>•</span>
                    Personalized learning
                </div>

                <p className="text-center text-slate-600 mt-5 text-xs">
                    © 2026 SyllabusAI | Learn Smarter, Not Harder.
                </p>

            </div>
        </div>
    );
}

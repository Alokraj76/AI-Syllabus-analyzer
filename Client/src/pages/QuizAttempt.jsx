
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { auth } from "../services/firebase";

import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    XCircle,
    Clock,
    BookOpen,
    Trophy,
    Target,
    Loader2,
    Sparkles,
    AlertCircle,
    RotateCcw,
    Send
} from "lucide-react";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api";

const QuizAttempt = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Fetch quiz
    useEffect(() => {
        const fetchQuiz = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(
                    `${API_URL}/quizzes/${id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load quiz."
                    );
                }

                setQuiz(data.quiz);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchQuiz();
    }, [id]);

    const questions = quiz?.questions || [];
    const question = questions[currentQuestion];

    const answeredCount = Object.keys(answers).length;
    const progress = questions.length
        ? ((currentQuestion + 1) / questions.length) * 100
        : 0;

    // Select answer
    const handleAnswer = (selectedAnswer) => {
        if (!question || submitting) return;

        setAnswers((previous) => ({
            ...previous,
            [question._id]: selectedAnswer
        }));

        setError("");
    };

    // Submit quiz
    const handleSubmit = async () => {
        try {
            setError("");

            if (answeredCount !== questions.length) {
                setError("Please answer all questions before submitting.");
                return;
            }

            if (!window.confirm("Are you sure you want to submit your quiz?")) {
                return;
            }

            setSubmitting(true);

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please login first.");
            }

            const token = await user.getIdToken();

            const formattedAnswers = questions.map((item) => ({
                questionId: item._id,
                selectedAnswer: answers[item._id]
            }));

            const response = await fetch(
                `${API_URL}/quizzes/${id}/submit`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        answers: formattedAnswers
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Quiz submission failed."
                );
            }

            setResult(data.result);

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // Loading screen
    if (loading) {
        return (
            <div className="min-h-screen bg-[#101714] flex flex-col items-center justify-center text-white">
                <Loader2 className="w-10 h-10 text-emerald-400 animate-spin mb-4" />
                <p className="text-slate-400">Loading your quiz...</p>
            </div>
        );
    }

    // Error screen
    if (error && !quiz && !result) {
        return (
            <div className="min-h-screen bg-[#101714] flex items-center justify-center p-6">
                <div className="glass-panel max-w-md w-full rounded-3xl p-8 text-center border border-red-400/10">
                    <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />

                    <h2 className="text-xl font-bold text-white mb-2">
                        Unable to Load Quiz
                    </h2>

                    <p className="text-red-300 text-sm mb-6">
                        {error}
                    </p>

                    <button
                        onClick={() => navigate("/quiz-generator")}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-[#07150F] font-bold py-3 rounded-xl transition"
                    >
                        Back to Quiz Generator
                    </button>
                </div>
            </div>
        );
    }

    // Result screen
    if (result) {
        const percentage = Number(result.percentage) || 0;

        return (
            <div className="min-h-screen bg-[#101714] text-white px-4 py-8 md:px-8 md:py-12 relative overflow-hidden">

                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-4xl mx-auto relative z-10">

                    {/* Result header */}
                    <div className="text-center mb-8 animate-fade-in">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center mb-5">
                            <Trophy className="w-8 h-8 text-emerald-400" />
                        </div>

                        <p className="text-emerald-400 font-semibold text-sm tracking-widest mb-3">
                            QUIZ COMPLETED
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold">
                            Your Quiz Result
                        </h1>

                        <p className="text-slate-400 mt-3">
                            Here's how you performed. Keep learning and improving!
                        </p>
                    </div>

                    {/* Score card */}
                    <div className="glass-panel rounded-3xl p-7 md:p-10 border border-emerald-400/15 text-center mb-8">

                        <div className="relative w-40 h-40 mx-auto mb-6 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                <circle
                                    cx="60"
                                    cy="60"
                                    r="50"
                                    stroke="#26382F"
                                    strokeWidth="9"
                                    fill="none"
                                />
                                <circle
                                    cx="60"
                                    cy="60"
                                    r="50"
                                    stroke="#10B981"
                                    strokeWidth="9"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeDasharray={`${Math.min(percentage, 100) * 3.14} 314`}
                                />
                            </svg>

                            <div className="absolute text-center">
                                <p className="text-4xl font-extrabold text-emerald-400">
                                    {percentage}%
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Your Score
                                </p>
                            </div>
                        </div>

                        <h2 className="text-xl font-bold mb-2">
                            {percentage >= 80
                                ? "Excellent Work!"
                                : percentage >= 50
                                    ? "Good Effort!"
                                    : "Keep Practicing!"}
                        </h2>

                        <p className="text-slate-400 text-sm mb-7">
                            You scored {result.score} out of {result.totalQuestions}.
                        </p>

                        <div className="grid grid-cols-2 gap-4">

                            <div className="bg-[#101714] border border-emerald-400/10 rounded-2xl p-5">
                                <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                                <p className="text-2xl font-bold text-emerald-400">
                                    {result.score}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Correct Answers
                                </p>
                            </div>

                            <div className="bg-[#101714] border border-red-400/10 rounded-2xl p-5">
                                <XCircle className="w-6 h-6 text-red-400 mx-auto mb-2" />
                                <p className="text-2xl font-bold text-red-400">
                                    {result.incorrectAnswers}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Incorrect Answers
                                </p>
                            </div>

                        </div>
                    </div>

                    {/* Answer review */}
                    <div className="flex items-center gap-3 mb-6">
                        <BookOpen className="w-6 h-6 text-emerald-400" />
                        <h2 className="text-2xl font-bold">
                            Answer Review
                        </h2>
                    </div>

                    <div className="space-y-5">
                        {result.results.map((item) => (
                            <div
                                key={item.questionNumber}
                                className="glass-panel rounded-2xl p-5 md:p-7 border border-white/5"
                            >
                                <div className="flex items-start gap-3 mb-5">
                                    <span className="shrink-0 text-emerald-400 font-bold">
                                        Q{item.questionNumber}.
                                    </span>

                                    <p className="font-semibold leading-relaxed">
                                        {item.question}
                                    </p>
                                </div>

                                <div className={`rounded-xl p-4 border ${
                                    item.isCorrect
                                        ? "bg-emerald-500/5 border-emerald-400/20"
                                        : "bg-red-500/5 border-red-400/20"
                                }`}>
                                    <div className="flex items-center gap-2 mb-2">
                                        {item.isCorrect
                                            ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                            : <XCircle className="w-4 h-4 text-red-400" />
                                        }

                                        <span className={`text-sm font-semibold ${
                                            item.isCorrect
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                        }`}>
                                            {item.isCorrect ? "Correct Answer" : "Incorrect Answer"}
                                        </span>
                                    </div>

                                    <p className="text-sm text-slate-300">
                                        Your answer: {item.selectedAnswer}
                                    </p>

                                    {!item.isCorrect && (
                                        <p className="text-sm text-emerald-400 mt-2">
                                            Correct answer: {item.correctAnswer}
                                        </p>
                                    )}
                                </div>

                                <div className="bg-[#101714] rounded-xl p-4 mt-4 border border-white/5">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Sparkles className="w-4 h-4 text-emerald-400" />
                                        <p className="text-emerald-400 text-sm font-semibold">
                                            Explanation
                                        </p>
                                    </div>

                                    <p className="text-slate-400 text-sm leading-relaxed">
                                        {item.explanation || "No explanation available."}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => navigate("/quiz-generator")}
                        className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-[#07150F] rounded-xl p-4 font-bold mt-8 transition hover:-translate-y-0.5"
                    >
                        <RotateCcw size={19} />
                        Generate Another Quiz
                    </button>

                </div>
            </div>
        );
    }

    if (!quiz || !question) {
        return (
            <div className="min-h-screen bg-[#101714] text-white flex items-center justify-center">
                Quiz could not be loaded.
            </div>
        );
    }

    const selectedAnswer = answers[question._id];

    return (
        <div className="min-h-screen bg-[#101714] text-white px-4 py-6 md:px-8 md:py-10 relative overflow-hidden">

            {/* Background */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">

                {/* Exit button */}
                <button
                    onClick={() => navigate("/quiz-generator")}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-emerald-400 transition mb-8 disabled:opacity-50"
                >
                    <ArrowLeft size={18} />
                    Exit Quiz
                </button>

                {/* Quiz header */}
                <div className="glass-panel rounded-2xl p-5 md:p-7 border border-white/5 mb-6 animate-fade-in">

                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                                <BookOpen size={16} />
                                {quiz.topic}
                            </span>

                            <span className="text-slate-600">•</span>

                            <span className="text-sm text-slate-400">
                                {quiz.difficulty}
                            </span>
                        </div>

                        <span className="flex items-center gap-2 text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-400/10 px-3 py-2 rounded-full">
                            <Target size={14} />
                            {answeredCount}/{questions.length} Answered
                        </span>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold mb-6">
                        {quiz.title}
                    </h1>

                    <div className="flex justify-between text-sm text-slate-400 mb-3">
                        <span>
                            Question {currentQuestion + 1} of {questions.length}
                        </span>

                        <span>
                            {Math.round(progress)}% Progress
                        </span>
                    </div>

                    <div className="w-full bg-[#26382F] h-2.5 rounded-full overflow-hidden">
                        <div
                            className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-full rounded-full transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Question card */}
                <div className="glass-panel rounded-3xl p-6 md:p-9 border border-white/5 animate-slide-up">

                    <div className="flex items-center justify-between gap-3 mb-7">
                        <span className="text-xs font-bold tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-400/10 px-3 py-2 rounded-lg">
                            QUESTION {currentQuestion + 1}
                        </span>

                        <span className="text-xs text-slate-500">
                            Choose one answer
                        </span>
                    </div>

                    <h2 className="text-xl md:text-2xl font-bold leading-relaxed mb-8">
                        {question.question}
                    </h2>

                    {/* Options */}
                    <div className="space-y-3">
                        {question.options.map((option, index) => {
                            const isSelected = selectedAnswer === option;

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleAnswer(option)}
                                    disabled={submitting}
                                    className={`group w-full text-left flex items-center gap-4 p-4 md:p-5 rounded-xl border transition-all duration-200 ${
                                        isSelected
                                            ? "border-emerald-400 bg-emerald-500/10 shadow-lg shadow-emerald-500/5"
                                            : "border-white/10 bg-[#101714]/70 hover:border-emerald-400/40 hover:bg-emerald-500/5"
                                    } disabled:opacity-60`}
                                >
                                    <span className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm transition ${
                                        isSelected
                                            ? "bg-emerald-500 text-[#07150F]"
                                            : "bg-white/5 text-slate-400 group-hover:text-emerald-400"
                                    }`}>
                                        {String.fromCharCode(65 + index)}
                                    </span>

                                    <span className={`flex-1 text-sm md:text-base ${
                                        isSelected ? "text-emerald-100 font-semibold" : "text-slate-300"
                                    }`}>
                                        {option}
                                    </span>

                                    {isSelected && (
                                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="flex items-center gap-2 bg-red-500/10 border border-red-400/20 text-red-300 rounded-xl p-4 mt-6 text-sm">
                            <AlertCircle size={18} className="shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="flex flex-col sm:flex-row justify-between gap-3 mt-9 pt-6 border-t border-white/5">

                        <button
                            onClick={() => {
                                setCurrentQuestion((previous) => previous - 1);
                                setError("");
                            }}
                            disabled={currentQuestion === 0 || submitting}
                            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-400 transition disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ArrowLeft size={18} />
                            Previous
                        </button>

                        {currentQuestion < questions.length - 1 ? (
                            <button
                                onClick={() => {
                                    setCurrentQuestion((previous) => previous + 1);
                                    setError("");
                                }}
                                disabled={submitting}
                                className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#07150F] font-bold transition disabled:opacity-50"
                            >
                                Next Question
                                <ArrowRight size={18} />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#07150F] font-bold transition disabled:opacity-50"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <Send size={18} />
                                        Submit Quiz
                                    </>
                                )}
                            </button>
                        )}

                    </div>
                </div>

                {/* Question navigation */}
                <div className="glass-panel rounded-2xl p-5 md:p-6 mt-6 border border-white/5">

                    <div className="flex items-center justify-between gap-3 mb-5">
                        <h3 className="font-bold text-white">
                            Question Navigation
                        </h3>

                        <span className="text-xs text-slate-400">
                            {answeredCount} of {questions.length} completed
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        {questions.map((item, index) => {
                            const isCurrent = currentQuestion === index;
                            const isAnswered = Boolean(answers[item._id]);

                            return (
                                <button
                                    key={item._id}
                                    onClick={() => {
                                        setCurrentQuestion(index);
                                        setError("");
                                    }}
                                    disabled={submitting}
                                    className={`w-11 h-11 rounded-xl text-sm font-bold border transition-all ${
                                        isCurrent
                                            ? "bg-emerald-500 text-[#07150F] border-emerald-400 shadow-lg shadow-emerald-500/20"
                                            : isAnswered
                                                ? "bg-emerald-500/15 text-emerald-400 border-emerald-400/30"
                                                : "bg-[#101714] text-slate-400 border-white/10 hover:border-emerald-400/40"
                                    }`}
                                >
                                    {isAnswered && !isCurrent
                                        ? <CheckCircle2 size={17} className="mx-auto" />
                                        : index + 1
                                    }
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap gap-5 mt-5 pt-4 border-t border-white/5 text-xs text-slate-400">
                        <span className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded bg-emerald-500" />
                            Current
                        </span>

                        <span className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded bg-emerald-500/30" />
                            Answered
                        </span>

                        <span className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded bg-white/10" />
                            Not answered
                        </span>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center mt-7 text-xs text-slate-600">
                    <p>Take your time. Review your answers before submitting.</p>
                </div>

            </div>
        </div>
    );
};

export default QuizAttempt;

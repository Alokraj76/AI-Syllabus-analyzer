
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { auth } from "../services/firebase";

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

    // Fetch quiz questions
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

    // Select answer
    const handleAnswer = (selectedAnswer) => {
        setAnswers((previous) => ({
            ...previous,
            [question._id]: selectedAnswer
        }));
    };

    // Submit quiz
    const handleSubmit = async () => {
        try {
            setError("");

            if (Object.keys(answers).length !== questions.length) {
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

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading your quiz...
            </div>
        );
    }

    if (error && !quiz && !result) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
                <p className="text-red-400 mb-5">{error}</p>
                <button
                    onClick={() => navigate("/quiz-generator")}
                    className="bg-indigo-600 px-6 py-3 rounded-xl"
                >
                    Back to Quiz Generator
                </button>
            </div>
        );
    }

    // Result screen
    if (result) {
        return (
            <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
                <div className="max-w-4xl mx-auto">

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center mb-8">
                        <p className="text-indigo-400 font-medium mb-3">
                            QUIZ COMPLETED
                        </p>

                        <h1 className="text-3xl font-bold mb-5">
                            Your Quiz Result
                        </h1>

                        <div className="text-6xl font-bold text-indigo-400 mb-3">
                            {result.percentage}%
                        </div>

                        <p className="text-slate-300 mb-6">
                            You scored {result.score} out of {result.totalQuestions}
                        </p>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-slate-950 rounded-xl p-4">
                                <p className="text-2xl font-bold text-green-400">
                                    {result.score}
                                </p>
                                <p className="text-slate-400 text-sm">
                                    Correct Answers
                                </p>
                            </div>

                            <div className="bg-slate-950 rounded-xl p-4">
                                <p className="text-2xl font-bold text-red-400">
                                    {result.incorrectAnswers}
                                </p>
                                <p className="text-slate-400 text-sm">
                                    Incorrect Answers
                                </p>
                            </div>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold mb-5">
                        Answer Review
                    </h2>

                    <div className="space-y-5">
                        {result.results.map((item) => (
                            <div
                                key={item.questionNumber}
                                className="bg-slate-900 border border-slate-800 rounded-xl p-6"
                            >
                                <div className="flex items-start gap-3 mb-4">
                                    <span className="text-indigo-400 font-bold">
                                        Q{item.questionNumber}.
                                    </span>

                                    <p className="font-medium">
                                        {item.question}
                                    </p>
                                </div>

                                <p className="text-sm mb-2">
                                    Your answer:{" "}
                                    <span className={
                                        item.isCorrect
                                            ? "text-green-400"
                                            : "text-red-400"
                                    }>
                                        {item.selectedAnswer}
                                    </span>
                                </p>

                                {!item.isCorrect && (
                                    <p className="text-sm text-green-400 mb-2">
                                        Correct answer: {item.correctAnswer}
                                    </p>
                                )}

                                <div className="bg-slate-950 rounded-lg p-4 mt-4">
                                    <p className="text-indigo-400 text-sm font-semibold mb-2">
                                        Explanation
                                    </p>
                                    <p className="text-slate-300 text-sm">
                                        {item.explanation || "No explanation available."}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={() => navigate("/quiz-generator")}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 rounded-xl p-4 font-semibold mt-8"
                    >
                        Generate Another Quiz
                    </button>

                </div>
            </div>
        );
    }

    if (!quiz || !question) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Quiz could not be loaded.
            </div>
        );
    }

    const selectedAnswer = answers[question._id];

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
            <div className="max-w-4xl mx-auto">

                <button
                    onClick={() => navigate("/quiz-generator")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Exit Quiz
                </button>

                <div className="mb-8">
                    <p className="text-indigo-400 text-sm font-medium mb-2">
                        {quiz.topic} • {quiz.difficulty}
                    </p>

                    <h1 className="text-3xl font-bold mb-5">
                        {quiz.title}
                    </h1>

                    <div className="flex justify-between text-sm text-slate-400 mb-3">
                        <span>
                            Question {currentQuestion + 1} of {questions.length}
                        </span>

                        <span>
                            {Object.keys(answers).length} answered
                        </span>
                    </div>

                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                            className="bg-indigo-500 h-full transition-all"
                            style={{
                                width: `${((currentQuestion + 1) / questions.length) * 100}%`
                            }}
                        />
                    </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8">

                    <h2 className="text-xl md:text-2xl font-semibold mb-7">
                        {currentQuestion + 1}. {question.question}
                    </h2>

                    <div className="space-y-3">
                        {question.options.map((option, index) => {
                            const isSelected = selectedAnswer === option;

                            return (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleAnswer(option)}
                                    className={`w-full text-left p-4 rounded-xl border transition ${
                                        isSelected
                                            ? "border-indigo-500 bg-indigo-500/10 text-indigo-300"
                                            : "border-slate-700 bg-slate-950 hover:border-slate-500"
                                    }`}
                                >
                                    <span className="font-semibold mr-3">
                                        {String.fromCharCode(65 + index)}.
                                    </span>

                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    {error && (
                        <p className="text-red-400 text-sm mt-5">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-col sm:flex-row justify-between gap-3 mt-8">

                        <button
                            onClick={() => {
                                setCurrentQuestion((previous) => previous - 1);
                                setError("");
                            }}
                            disabled={currentQuestion === 0 || submitting}
                            className="px-6 py-3 rounded-xl border border-slate-700 disabled:opacity-40"
                        >
                            ← Previous
                        </button>

                        {currentQuestion < questions.length - 1 ? (
                            <button
                                onClick={() => {
                                    setCurrentQuestion((previous) => previous + 1);
                                    setError("");
                                }}
                                disabled={submitting}
                                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Next →
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={submitting}
                                className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-700 disabled:opacity-50 font-semibold"
                            >
                                {submitting ? "Submitting..." : "Submit Quiz"}
                            </button>
                        )}

                    </div>

                </div>

                {/* Question navigation */}
                <div className="mt-7">
                    <p className="text-sm text-slate-400 mb-3">
                        Question Navigation
                    </p>

                    <div className="flex flex-wrap gap-2">
                        {questions.map((item, index) => (
                            <button
                                key={item._id}
                                onClick={() => {
                                    setCurrentQuestion(index);
                                    setError("");
                                }}
                                className={`w-10 h-10 rounded-lg text-sm font-semibold ${
                                    currentQuestion === index
                                        ? "bg-indigo-600"
                                        : answers[item._id]
                                            ? "bg-green-700"
                                            : "bg-slate-800"
                                }`}
                            >
                                {index + 1}
                            </button>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default QuizAttempt;

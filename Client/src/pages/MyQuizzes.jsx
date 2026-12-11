
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api";

const MyQuizzes = () => {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchQuizzes = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please login first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(
                    `${API_URL}/quizzes`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to fetch quizzes."
                    );
                }

                setQuizzes(data.quizzes || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchQuizzes();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading your quizzes...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
            <div className="max-w-6xl mx-auto">

                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-slate-400 hover:text-white mb-8"
                >
                    ← Back to Dashboard
                </button>

                <div className="flex flex-col sm:flex-row justify-between gap-4 mb-10">
                    <div>
                        <p className="text-indigo-400 font-medium mb-2">
                            YOUR LEARNING PROGRESS
                        </p>

                        <h1 className="text-3xl md:text-4xl font-bold mb-3">
                            My Quizzes
                        </h1>

                        <p className="text-slate-400">
                            Review your generated quizzes and track your performance.
                        </p>
                    </div>

                    <button
                        onClick={() => navigate("/quiz-generator")}
                        className="h-fit bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl font-semibold"
                    >
                        + Generate Quiz
                    </button>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                {!error && quizzes.length === 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center">
                        <h2 className="text-xl font-semibold mb-3">
                            No quizzes yet
                        </h2>

                        <p className="text-slate-400 mb-6">
                            Generate your first AI quiz and start testing your knowledge.
                        </p>

                        <button
                            onClick={() => navigate("/quiz-generator")}
                            className="bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl"
                        >
                            Generate Your First Quiz
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {quizzes.map((quiz) => {
                        const percentage = quiz.attempted && quiz.totalQuestions > 0
                            ? Math.round(
                                (quiz.score / quiz.totalQuestions) * 100
                            )
                            : null;

                        return (
                            <div
                                key={quiz._id}
                                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                            >
                                <div className="flex justify-between items-start gap-3 mb-5">
                                    <span className="text-indigo-400 text-xs font-semibold bg-indigo-500/10 px-3 py-1 rounded-full">
                                        {quiz.difficulty}
                                    </span>

                                    <span className={`text-xs px-3 py-1 rounded-full ${
                                        quiz.attempted
                                            ? "bg-green-500/10 text-green-400"
                                            : "bg-yellow-500/10 text-yellow-400"
                                    }`}>
                                        {quiz.attempted ? "Completed" : "Pending"}
                                    </span>
                                </div>

                                <h2 className="text-xl font-bold mb-2">
                                    {quiz.title}
                                </h2>

                                <p className="text-slate-400 text-sm mb-5">
                                    Topic: {quiz.topic}
                                </p>

                                <div className="bg-slate-950 rounded-xl p-4 mb-5">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-slate-400">
                                            Total Questions
                                        </span>

                                        <span className="font-semibold">
                                            {quiz.totalQuestions}
                                        </span>
                                    </div>

                                    {quiz.attempted && (
                                        <>
                                            <div className="flex justify-between text-sm mb-2">
                                                <span className="text-slate-400">
                                                    Your Score
                                                </span>

                                                <span className="font-semibold text-green-400">
                                                    {quiz.score}/{quiz.totalQuestions}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-400">
                                                    Percentage
                                                </span>

                                                <span className="font-semibold text-indigo-400">
                                                    {percentage}%
                                                </span>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <button
                                    onClick={() => {
                                        if (!quiz.attempted) {
                                            navigate(`/quiz/${quiz._id}`);
                                        }
                                    }}
                                    disabled={quiz.attempted}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-400 rounded-xl p-3 font-semibold transition"
                                >
                                    {quiz.attempted
                                        ? "Quiz Completed"
                                        : "Start Quiz →"}
                                </button>
                            </div>
                        );
                    })}
                </div>

            </div>
        </div>
    );
};

export default MyQuizzes;

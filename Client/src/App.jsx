
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Settings from "./pages/Settings";
import Dashboard from "./pages/Dashboard";

import Syllabus from "./pages/Syllabus";
import SyllabusDetails from "./pages/SyllabusDetails";
import MySyllabi from "./pages/MySyllabi";

import StudyPlanner from "./pages/StudyPlanner";
import StudyPlanDetails from "./pages/StudyPlanDetails";
import MyStudyPlans from "./pages/MyStudyPlans";

import Analytics from "./pages/Analytics";

import QuizGenerator from "./pages/QuizGenerator";
import QuizAttempt from "./pages/QuizAttempt";
import MyQuizzes from "./pages/MyQuizzes";
import QuizAnalytics from "./pages/QuizAnalytics";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Landing Page */}
                <Route
                    path="/"
                    element={<Landing />}
                />

                {/* Authentication */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                {/* Settings */}
                <Route
                    path="/settings"
                    element={
                        <ProtectedRoute>
                            <Settings />
                        </ProtectedRoute>
                    }
                />

                {/* Dashboard */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Syllabus */}
                <Route
                    path="/syllabus"
                    element={
                        <ProtectedRoute>
                            <Syllabus />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/syllabus/:id"
                    element={
                        <ProtectedRoute>
                            <SyllabusDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-syllabi"
                    element={
                        <ProtectedRoute>
                            <MySyllabi />
                        </ProtectedRoute>
                    }
                />

                {/* Study Planner */}
                <Route
                    path="/study-planner"
                    element={
                        <ProtectedRoute>
                            <StudyPlanner />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/study-planner/:id"
                    element={
                        <ProtectedRoute>
                            <StudyPlanDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-study-plans"
                    element={
                        <ProtectedRoute>
                            <MyStudyPlans />
                        </ProtectedRoute>
                    }
                />

                {/* Analytics */}
                <Route
                    path="/analytics"
                    element={
                        <ProtectedRoute>
                            <Analytics />
                        </ProtectedRoute>
                    }
                />

                {/* Quiz */}
                <Route
                    path="/quiz/:id"
                    element={
                        <ProtectedRoute>
                            <QuizAttempt />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/quiz-generator"
                    element={
                        <ProtectedRoute>
                            <QuizGenerator />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-quizzes"
                    element={
                        <ProtectedRoute>
                            <MyQuizzes />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/quiz-analytics"
                    element={
                        <ProtectedRoute>
                            <QuizAnalytics />
                        </ProtectedRoute>
                    }
                />

                {/* Unknown URLs */}
                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
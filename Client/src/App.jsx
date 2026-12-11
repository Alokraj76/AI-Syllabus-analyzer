
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Settings from "./pages/Settings";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Syllabus from "./pages/Syllabus.jsx";
import SyllabusDetails from "./pages/SyllabusDetails";
import MySyllabi from "./pages/MySyllabi";
import StudyPlanner from "./pages/StudyPlanner";
import StudyPlanDetails from "./pages/StudyPlanDetails";
import Analytics from "./pages/Analytics";
import { auth } from "./services/firebase";
import ProtectedRoute from "./components/ProtectedRoute";
import MyStudyPlans from "./pages/MyStudyPlans";
import QuizGenerator from "./pages/QuizGenerator";
import QuizAttempt from "./pages/QuizAttempt";
import MyQuizzes from "./pages/MyQuizzes";
import QuizAnalytics from "./pages/QuizAnalytics";

function App() {
    

const getFirebaseToken = async () => {
    try {
        const token = await auth.currentUser.getIdToken();
        console.log("Firebase ID Token:", token);
    } catch (error) {
        console.error("Token error:", error);
    }
};
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/settings"
                    element={
                        <ProtectedRoute>
                            <Settings />
                        </ProtectedRoute>
                    }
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
                <Route
                    path="/my-study-plans"
                    element={
                        <ProtectedRoute>
                            <MyStudyPlans />
                        </ProtectedRoute>
                    }
                />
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

                {/* Analytics */}
                <Route
                    path="/analytics"
                    element={
                        <ProtectedRoute>
                            <Analytics />
                        </ProtectedRoute>
                    }
                />

                {/* Default Route */}
                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;

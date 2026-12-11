
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    loginUser,
    googleLogin
} from "../services/authService";

import { useAuth } from "../context/AuthContext";

export default function Login() {

    const navigate = useNavigate();
    const { user, profile, loading: authLoading } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await loginUser(email, password);
            navigate("/dashboard");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError("");
        setLoading(true);

        try {
            await googleLogin();
            navigate("/dashboard");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Already authenticated users
    if (authLoading) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                Loading...
            </div>
        );
    }

    if (user && profile) {
        return (
            <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="bg-blue-600 px-6 py-3 rounded-lg"
                >
                    Go to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-5">

            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">

                <h1 className="text-4xl font-bold text-blue-500 text-center">
                    SyllabusAI
                </h1>

                <p className="text-slate-400 text-center mt-3">
                    Your Intelligent AI Study Planner
                </p>

                <h2 className="text-2xl font-semibold text-white mt-8">
                    Welcome Back!
                </h2>

                <p className="text-slate-400 mt-2">
                    Login to continue your learning journey.
                </p>

                <form onSubmit={handleLogin} className="mt-7 space-y-5">

                    <div>
                        <label className="text-slate-300 block mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="text-slate-300 block mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    {error && (
                        <p className="text-red-400 text-sm break-words">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold p-3 rounded-lg"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>

                </form>

                <div className="flex items-center gap-3 my-6">
                    <div className="h-px bg-slate-700 flex-1"></div>
                    <span className="text-slate-500 text-sm">OR</span>
                    <div className="h-px bg-slate-700 flex-1"></div>
                </div>

                <button
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full border border-slate-700 text-white p-3 rounded-lg hover:bg-slate-800 disabled:opacity-50"
                >
                    {loading ? "Please wait..." : "Continue with Google"}
                </button>

                <p className="text-center text-slate-400 mt-7">
                    Don't have an account?{" "}
                    <Link
                        to="/register"
                        className="text-blue-400 hover:underline"
                    >
                        Create Account
                    </Link>
                </p>

            </div>
        </div>
    );
}

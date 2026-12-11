
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";

export default function Register() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Handle registration
    const handleRegister = async (e) => {
        e.preventDefault();

        setError("");

        // Validate password
        if (password.length < 6) {
            setError("Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            // Create Firebase account
            await registerUser(name, email, password);

            // Redirect to dashboard
            navigate("/dashboard");

        } catch (err) {
            console.error("Registration error:", err);

            switch (err.code) {
                case "auth/email-already-in-use":
                    setError("This email is already registered.");
                    break;

                case "auth/invalid-email":
                    setError("Please enter a valid email address.");
                    break;

                case "auth/weak-password":
                    setError("Please choose a stronger password.");
                    break;

                default:
                    setError(err.message || "Registration failed. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="min-h-screen flex items-center justify-center bg-slate-950 p-5">

            <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-10 shadow-2xl">

                {/* Heading */}

                <h1 className="text-4xl font-bold text-white text-center">
                    Create Account
                </h1>

                <p className="text-slate-400 text-center mt-3">
                    Start your smart learning journey with SyllabusAI.
                </p>

                {/* Registration Form */}

                <form
                    onSubmit={handleRegister}
                    className="mt-8 space-y-6"
                >

                    {/* Full Name */}

                    <div>
                        <label className="text-slate-300 block mb-2">
                            Full Name
                        </label>

                        <input
                            type="text"
                            placeholder="Enter your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            className="w-full p-4 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Email */}

                    <div>
                        <label className="text-slate-300 block mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-4 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Password */}

                    <div>
                        <label className="text-slate-300 block mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="Create a password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={6}
                            required
                            className="w-full p-4 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Confirm Password */}

                    <div>
                        <label className="text-slate-300 block mb-2">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="w-full p-4 rounded-lg bg-slate-800 text-white border border-slate-700 outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Error Message */}

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Register Button */}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold p-4 rounded-lg transition"
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                {/* Login Link */}

                <p className="text-center text-slate-400 mt-7">

                    Already registered?{" "}

                    <Link
                        to="/login"
                        className="text-blue-400 hover:text-blue-300 font-semibold"
                    >
                        Login
                    </Link>

                </p>

                <p className="text-center text-slate-500 text-sm mt-5">
                    © 2026 SyllabusAI. Smart learning starts here.
                </p>

            </div>

        </div>
    );
}

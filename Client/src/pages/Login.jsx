
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    loginUser,
    googleLogin
} from "../services/authService";

import { useAuth } from "../context/AuthContext";

import {
    GraduationCap,
    Mail,
    Lock,
    ArrowRight,
    BookOpen,
    BrainCircuit,
    CalendarCheck,
    Sparkles,
    Loader2,
    ShieldCheck,
    Eye,
    EyeOff
} from "lucide-react";

export default function Login() {
    const navigate = useNavigate();
    const { user, profile, loading: authLoading } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // Separate loading states
    const [isEmailLoading, setIsEmailLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const isLoginLoading = isEmailLoading || isGoogleLoading;

    // Email and password login
    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setIsEmailLoading(true);

        try {
            await loginUser(email, password);
            navigate("/dashboard");
        } catch (err) {
            setError(err.message || "Unable to sign in.");
        } finally {
            setIsEmailLoading(false);
        }
    };

    // Google login
    const handleGoogleLogin = async () => {
        setError("");
        setIsGoogleLoading(true);

        try {
            await googleLogin();
            navigate("/dashboard");
        } catch (err) {
            setError(err.message || "Google sign-in failed.");
        } finally {
            setIsGoogleLoading(false);
        }
    };

    // Authentication loading
    if (authLoading) {
        return (
            <div className="min-h-screen bg-[#101714] flex items-center justify-center">
                <div className="text-center">
                    <Loader2
                        size={35}
                        className="animate-spin text-emerald-400 mx-auto mb-4"
                    />
                    <p className="text-slate-400">
                        Preparing your learning space...
                    </p>
                </div>
            </div>
        );
    }

    // Already authenticated users
    if (user && profile) {
        return (
            <div className="min-h-screen bg-[#101714] flex items-center justify-center p-5">
                <div className="glass-panel p-8 rounded-3xl text-center max-w-md w-full">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-400/10 flex items-center justify-center mx-auto mb-5">
                        <GraduationCap
                            size={32}
                            className="text-emerald-400"
                        />
                    </div>

                    <h2 className="text-2xl font-bold text-white">
                        Welcome Back!
                    </h2>

                    <p className="text-slate-400 mt-2 mb-6">
                        You're already signed in. Continue to your dashboard.
                    </p>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold p-3.5 rounded-xl transition"
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#101714] text-white flex items-center justify-center p-4 md:p-8 relative overflow-hidden">

            {/* Background Effects */}
            <div className="absolute top-[-150px] left-[-100px] w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="absolute bottom-[-150px] right-[-100px] w-96 h-96 bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

            {/* Main Container */}
            <div className="relative w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-0">

                {/* Left Side - Branding */}
                <div className="hidden lg:flex flex-col justify-between p-12 rounded-l-3xl border border-white/5 bg-gradient-to-br from-[#182820] via-[#14221B] to-[#101714] relative overflow-hidden">

                    <div className="absolute right-[-100px] bottom-[-100px] w-80 h-80 rounded-full border border-emerald-400/10" />

                    <div className="absolute right-[-60px] bottom-[-60px] w-64 h-64 rounded-full border border-emerald-400/10" />

                    {/* Logo */}
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <GraduationCap
                                size={29}
                                className="text-emerald-400"
                            />
                        </div>

                        <h1 className="text-2xl font-bold">
                            Syllabus<span className="gradient-text">AI</span>
                        </h1>
                    </div>

                    {/* Main Content */}
                    <div className="relative z-10 my-12">

                        <span className="inline-flex items-center gap-2 text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 px-4 py-2 rounded-full text-xs font-semibold mb-7">
                            <Sparkles size={15} />
                            YOUR AI-POWERED LEARNING PARTNER
                        </span>

                        <h2 className="text-4xl xl:text-5xl font-bold leading-tight">
                            Turn Your
                            <span className="gradient-text block">
                                Syllabus Into
                            </span>
                            Success.
                        </h2>

                        <p className="text-slate-400 mt-6 leading-relaxed max-w-md">
                            Learn smarter, plan better, and achieve your
                            academic goals with personalized AI-powered
                            study planning.
                        </p>

                        {/* Features */}
                        <div className="mt-10 space-y-5">

                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                    <BrainCircuit
                                        size={21}
                                        className="text-emerald-400"
                                    />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-white">
                                        AI Syllabus Analysis
                                    </h3>
                                    <p className="text-sm text-slate-500">
                                        Break complex topics into simple tasks.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                    <CalendarCheck
                                        size={21}
                                        className="text-emerald-400"
                                    />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-white">
                                        Smart Study Planning
                                    </h3>
                                    <p className="text-sm text-slate-500">
                                        Organize your daily learning schedule.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                    <BookOpen
                                        size={21}
                                        className="text-emerald-400"
                                    />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-white">
                                        AI Quiz Generation
                                    </h3>
                                    <p className="text-sm text-slate-500">
                                        Test your knowledge and track progress.
                                    </p>
                                </div>
                            </div>

                        </div>
                    </div>

                    <p className="relative z-10 text-slate-600 text-xs">
                        © 2026 SyllabusAI. Learn smarter, every day.
                    </p>
                </div>

                {/* Right Side - Login Form */}
                <div className="glass-panel lg:rounded-l-none rounded-3xl lg:rounded-r-3xl border border-white/10 p-6 sm:p-10 md:p-12 flex flex-col justify-center">

                    {/* Mobile Logo */}
                    <div className="flex lg:hidden items-center justify-center gap-3 mb-9">
                        <div className="w-11 h-11 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                            <GraduationCap
                                size={27}
                                className="text-emerald-400"
                            />
                        </div>

                        <h1 className="text-2xl font-bold">
                            Syllabus<span className="gradient-text">AI</span>
                        </h1>
                    </div>

                    {/* Heading */}
                    <div className="mb-8">

                        <span className="text-emerald-400 text-xs font-bold tracking-[0.2em] uppercase">
                            Welcome Back
                        </span>

                        <h2 className="text-3xl sm:text-4xl font-bold mt-3">
                            Sign In to Your
                            <span className="gradient-text"> Account</span>
                        </h2>

                        <p className="text-slate-400 mt-3 text-sm">
                            Continue your learning journey with SyllabusAI.
                        </p>

                    </div>

                    {/* Login Form */}
                    <form onSubmit={handleLogin} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    autoComplete="email"
                                    disabled={isLoginLoading}
                                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-[#101714] border border-white/10 text-white placeholder:text-slate-600 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Password
                            </label>

                            <div className="relative">
                                <Lock
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    autoComplete="current-password"
                                    disabled={isLoginLoading}
                                    className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#101714] border border-white/10 text-white placeholder:text-slate-600 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={isLoginLoading}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-400 transition"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? (
                                        <EyeOff size={19} />
                                    ) : (
                                        <Eye size={19} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-red-300 text-sm">
                                <span className="shrink-0">⚠</span>
                                <p className="break-words">{error}</p>
                            </div>
                        )}

                        {/* Email Login Button */}
                        <button
                            type="submit"
                            disabled={isLoginLoading}
                            className="group w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold py-3.5 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20"
                        >
                            {isEmailLoading ? (
                                <>
                                    <Loader2 size={19} className="animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight
                                        size={19}
                                        className="group-hover:translate-x-1 transition-transform"
                                    />
                                </>
                            )}
                        </button>

                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-4 my-7">
                        <div className="h-px bg-white/10 flex-1" />
                        <span className="text-slate-500 text-xs font-semibold">
                            OR CONTINUE WITH
                        </span>
                        <div className="h-px bg-white/10 flex-1" />
                    </div>

                    {/* Google Login */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={isLoginLoading}
                        className="w-full flex items-center justify-center gap-3 border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] hover:border-emerald-400/30 text-white font-medium py-3.5 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isGoogleLoading ? (
                            <>
                                <Loader2 size={19} className="animate-spin" />
                                Connecting to Google...
                            </>
                        ) : (
                            <>
                                <svg
                                    viewBox="0 0 48 48"
                                    className="w-5 h-5"
                                    aria-hidden="true"
                                >
                                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" transform="translate(0 4)" />
                                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.94 46.98 31.82 46.98 24.55z" />
                                    <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.55 2.56 10.78l7.97-6.19z" transform="translate(0 4)" />
                                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.91 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" transform="translate(0 -4)" />
                                </svg>

                                Continue with Google
                            </>
                        )}
                    </button>

                    {/* Register Link */}
                    <p className="text-center text-slate-400 text-sm mt-8">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="text-emerald-400 hover:text-emerald-300 font-semibold transition"
                        >
                            Create Account
                        </Link>
                    </p>

                    {/* Security Note */}
                    <div className="flex items-center justify-center gap-2 mt-7 text-slate-600 text-xs">
                        <ShieldCheck size={15} className="text-emerald-500" />
                        Your account is protected with secure authentication.
                    </div>

                </div>

            </div>
        </div>
    );
}

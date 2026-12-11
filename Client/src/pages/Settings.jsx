
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { auth } from "../services/firebase";

import NotificationSettings from "../components/NotificationSettings";
import ReminderSettings from "../components/ReminderSettings";

import {
    User,
    Mail,
    Lock,
    Save,
    ArrowLeft,
    LogOut,
    GraduationCap,
    ShieldCheck,
    Settings as SettingsIcon,
    Bell,
    Clock,
    CheckCircle2,
    AlertCircle
} from "lucide-react";

import {
    updateUserProfile,
    changeUserPassword,
    logoutUser
} from "../services/authService";

export default function Settings() {
    const navigate = useNavigate();
    const { profile, user, refreshProfile } = useAuth();

    const [name, setName] = useState(
        profile?.name || user?.displayName || ""
    );

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [savingProfile, setSavingProfile] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const email = user?.email || auth.currentUser?.email || "";

    // Update profile name
    const handleProfileUpdate = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!name.trim()) {
            setError("Name cannot be empty.");
            return;
        }

        try {
            setSavingProfile(true);

            await updateUserProfile(name.trim());
            await refreshProfile();

            setMessage("Profile name updated successfully!");
        } catch (err) {
            console.error("Profile update error:", err);
            setError(err.message || "Failed to update profile.");
        } finally {
            setSavingProfile(false);
        }
    };

    // Change password
    const handlePasswordChange = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (newPassword.length < 6) {
            setError("New password must contain at least 6 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        try {
            setChangingPassword(true);

            await changeUserPassword(
                currentPassword,
                newPassword
            );

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setMessage("Password changed successfully!");
        } catch (err) {
            console.error("Password change error:", err);

            if (
                err.code === "auth/wrong-password" ||
                err.code === "auth/invalid-credential"
            ) {
                setError("Your current password is incorrect.");
            } else if (err.code === "auth/weak-password") {
                setError("Please choose a stronger password.");
            } else {
                setError(err.message || "Failed to change password.");
            }
        } finally {
            setChangingPassword(false);
        }
    };

    // Logout
    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate("/login");
        } catch (err) {
            setError("Logout failed. Please try again.");
        }
    };

    const inputClass =
        "w-full bg-[#101714] border border-white/10 rounded-xl p-3.5 text-white placeholder:text-slate-500 outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition";

    const labelClass =
        "block text-sm font-medium text-slate-300 mb-2";

    return (
        <div className="min-h-screen ambient-background text-white">

            {/* Header */}
            <header className="border-b border-white/5 bg-[#101714]/70 backdrop-blur-xl px-5 md:px-8 py-5">

                <div className="max-w-6xl mx-auto flex justify-between items-center">

                    <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <GraduationCap
                                size={27}
                                className="text-emerald-400"
                            />
                        </div>

                        <h1 className="text-xl md:text-2xl font-bold">
                            Syllabus<span className="gradient-text">AI</span>
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 text-slate-400 hover:text-emerald-300 transition text-sm"
                    >
                        <ArrowLeft size={18} />
                        Dashboard
                    </button>

                </div>

            </header>

            <main className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-10">

                {/* Page Heading */}
                <div className="mb-9 animate-fade-in">

                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-11 h-11 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <SettingsIcon
                                size={23}
                                className="text-emerald-400"
                            />
                        </div>

                        <span className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-400">
                            Manage Your Account
                        </span>
                    </div>

                    <h2 className="text-3xl md:text-4xl font-bold">
                        Account <span className="gradient-text">Settings</span>
                    </h2>

                    <p className="text-slate-400 mt-3 max-w-xl">
                        Manage your personal information, security,
                        notifications, and study preferences.
                    </p>

                </div>

                {/* Success Message */}
                {message && (
                    <div className="bg-emerald-400/10 border border-emerald-400/20 text-emerald-300 p-4 rounded-xl mb-6 flex items-center gap-3 animate-fade-in">
                        <CheckCircle2 size={20} />
                        {message}
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-4 rounded-xl mb-6 flex items-center gap-3 animate-fade-in">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Account Forms */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Profile Settings */}
                    <section className="glass-panel rounded-3xl p-6 md:p-7 animate-slide-up">

                        <div className="flex items-center gap-4 mb-7">

                            <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                                <User
                                    size={24}
                                    className="text-emerald-300"
                                />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold">
                                    Profile Information
                                </h3>

                                <p className="text-slate-400 text-sm mt-1">
                                    Update your personal details.
                                </p>
                            </div>

                        </div>

                        <form onSubmit={handleProfileUpdate}>

                            <label className={labelClass}>
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                required
                                className={`${inputClass} mb-5`}
                            />

                            <label className={labelClass}>
                                Email Address
                            </label>

                            <div className="flex items-center gap-3 bg-[#101714] border border-white/10 rounded-xl p-3.5 mb-7">
                                <Mail
                                    size={19}
                                    className="text-emerald-400 shrink-0"
                                />

                                <span className="text-slate-300 text-sm break-all">
                                    {email}
                                </span>

                                <span className="ml-auto text-xs text-slate-500 shrink-0">
                                    Verified account
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="w-full flex justify-center items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 py-3.5 rounded-xl font-bold transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20"
                            >
                                <Save size={18} />
                                {savingProfile ? "Saving..." : "Save Profile"}
                            </button>

                        </form>
                    </section>

                    {/* Password Settings */}
                    <section className="glass-panel rounded-3xl p-6 md:p-7 animate-slide-up">

                        <div className="flex items-center gap-4 mb-7">

                            <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                                <ShieldCheck
                                    size={24}
                                    className="text-emerald-300"
                                />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold">
                                    Account Security
                                </h3>

                                <p className="text-slate-400 text-sm mt-1">
                                    Keep your account secure.
                                </p>
                            </div>

                        </div>

                        <form onSubmit={handlePasswordChange}>

                            <label className={labelClass}>
                                Current Password
                            </label>

                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                autoComplete="current-password"
                                required
                                className={`${inputClass} mb-5`}
                            />

                            <label className={labelClass}>
                                New Password
                            </label>

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                required
                                className={`${inputClass} mb-5`}
                            />

                            <label className={labelClass}>
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                required
                                className={`${inputClass} mb-7`}
                            />

                            <button
                                type="submit"
                                disabled={changingPassword}
                                className="w-full flex justify-center items-center gap-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 py-3.5 rounded-xl font-bold transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20"
                            >
                                <Lock size={18} />
                                {changingPassword
                                    ? "Updating..."
                                    : "Change Password"}
                            </button>

                        </form>
                    </section>

                </div>

                {/* Notification Settings */}
                <section className="mt-8 animate-slide-up">

                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <Bell
                                size={21}
                                className="text-emerald-300"
                            />
                        </div>

                        <div>
                            <h3 className="text-xl font-bold">
                                Notification Preferences
                            </h3>

                            <p className="text-sm text-slate-400">
                                Manage your browser notifications.
                            </p>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-4 md:p-6">
                        <NotificationSettings />
                    </div>

                </section>

                {/* Reminder Settings */}
                <section className="mt-8 animate-slide-up">

                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <Clock
                                size={21}
                                className="text-emerald-300"
                            />
                        </div>

                        <div>
                            <h3 className="text-xl font-bold">
                                Study Reminder Settings
                            </h3>

                            <p className="text-sm text-slate-400">
                                Customize your study reminder preferences.
                            </p>
                        </div>
                    </div>

                    <div className="glass-panel rounded-2xl p-4 md:p-6">
                        <ReminderSettings />
                    </div>

                </section>

                {/* Logout */}
                <section className="mt-8 rounded-3xl border border-red-400/15 bg-gradient-to-r from-red-950/20 to-[#18231E] p-6 md:p-7">

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">

                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <LogOut
                                    size={21}
                                    className="text-red-400"
                                />

                                <h3 className="font-bold text-lg">
                                    Sign Out
                                </h3>
                            </div>

                            <p className="text-slate-400 text-sm">
                                Sign out of your SyllabusAI account on this device.
                            </p>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center justify-center gap-2 bg-red-500/10 border border-red-400/20 text-red-400 hover:bg-red-500 hover:text-white px-6 py-3 rounded-xl transition-all duration-300"
                        >
                            <LogOut size={18} />
                            Logout
                        </button>

                    </div>

                </section>

                <footer className="text-center text-slate-600 mt-10 text-sm">
                    © 2026 SyllabusAI | Built for smarter learning 🌱
                </footer>

            </main>
        </div>
    );
}

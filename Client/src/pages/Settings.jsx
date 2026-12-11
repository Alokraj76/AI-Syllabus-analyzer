
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { auth } from "../services/firebase";
import NotificationSettings from "../components/NotificationSettings";
import ReminderSettings from "../components/ReminderSettings";
import {
    updateUserProfile,
    changeUserPassword,
    logoutUser
} from "../services/authService";1

import {
    User,
    Mail,
    Lock,
    Save,
    ArrowLeft,
    LogOut,
    GraduationCap,
    ShieldCheck
} from "lucide-react";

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

    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Header */}
            <header className="bg-slate-900 border-b border-slate-800 px-6 py-5">
                <div className="max-w-5xl mx-auto flex justify-between items-center">

                    <div className="flex items-center gap-3">
                        <GraduationCap
                            size={32}
                            className="text-blue-500"
                        />

                        <h1 className="text-2xl font-bold">
                            Syllabus<span className="text-blue-500">AI</span>
                        </h1>
                    </div>

                    <button
                        onClick={() => navigate("/dashboard")}
                        className="flex items-center gap-2 text-slate-300 hover:text-white transition"
                    >
                        <ArrowLeft size={18} />
                        Dashboard
                    </button>

                </div>
            </header>

            <main className="max-w-5xl mx-auto p-5 md:p-8">

                {/* Page Heading */}
                <div className="mb-8">
                    <h2 className="text-3xl font-bold">
                        Account Settings
                    </h2>

                    <p className="text-slate-400 mt-2">
                        Manage your profile and account security.
                    </p>
                </div>

                {/* Messages */}
                {message && (
                    <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-lg mb-6">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg mb-6">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Profile Settings */}
                    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-blue-500/10 p-3 rounded-xl">
                                <User size={24} className="text-blue-400" />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold">
                                    Profile Information
                                </h3>

                                <p className="text-slate-400 text-sm">
                                    Update your personal details.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleProfileUpdate}>

                            <label className="block text-sm text-slate-300 mb-2">
                                Full Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-blue-500 mb-5"
                            />

                            <label className="block text-sm text-slate-300 mb-2">
                                Email Address
                            </label>

                            <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-lg p-3 mb-6">
                                <Mail size={18} className="text-slate-400" />

                                <span className="text-slate-300 text-sm break-all">
                                    {email}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={savingProfile}
                                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-3 rounded-lg font-semibold transition"
                            >
                                <Save size={18} />
                                {savingProfile ? "Saving..." : "Save Profile"}
                            </button>

                        </form>
                    </section>

                    {/* Password Settings */}
                    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">

                        <div className="flex items-center gap-3 mb-6">
                            <div className="bg-purple-500/10 p-3 rounded-xl">
                                <ShieldCheck size={24} className="text-purple-400" />
                            </div>

                            <div>
                                <h3 className="text-xl font-bold">
                                    Account Security
                                </h3>

                                <p className="text-slate-400 text-sm">
                                    Change your account password.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handlePasswordChange}>

                            <label className="block text-sm text-slate-300 mb-2">
                                Current Password
                            </label>

                            <input
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                autoComplete="current-password"
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-purple-500 mb-5"
                            />

                            <label className="block text-sm text-slate-300 mb-2">
                                New Password
                            </label>

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-purple-500 mb-5"
                            />

                            <label className="block text-sm text-slate-300 mb-2">
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 outline-none focus:border-purple-500 mb-6"
                            />

                            <button
                                type="submit"
                                disabled={changingPassword}
                                className="w-full flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 py-3 rounded-lg font-semibold transition"
                            >
                                <Lock size={18} />
                                {changingPassword ? "Updating..." : "Change Password"}
                            </button>

                        </form>
                    </section>

                </div>

                {/* Browser Notification Settings */}
                <NotificationSettings />
                <ReminderSettings />
                {/* Logout */}
                <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-6 flex flex-wrap justify-between items-center gap-4">

                    <div>
                        <h3 className="font-bold text-lg">
                            Sign out
                        </h3>

                        <p className="text-slate-400 text-sm mt-1">
                            Sign out of your SyllabusAI account.
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white px-5 py-3 rounded-lg transition"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>

                </section>

                <footer className="text-center text-slate-600 mt-10 text-sm">
                    © 2026 SyllabusAI | Account Settings
                </footer>

            </main>
        </div>
    );
}

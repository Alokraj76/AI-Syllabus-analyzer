
import { useEffect, useState } from "react";
import {
    Clock,
    Bell,
    Save,
    CheckCircle2,
    AlertCircle,
    Loader2,
    CalendarCheck,
    BellRing,
    Moon
} from "lucide-react";

import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api/notifications";

function ReminderSettings() {
    const [enabled, setEnabled] = useState(true);
    const [dailyReminderTime, setDailyReminderTime] = useState("09:00");
    const [taskReminderEnabled, setTaskReminderEnabled] = useState(true);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load saved preferences
    useEffect(() => {
        const loadPreferences = async () => {
            try {
                const user = auth.currentUser;

                if (!user) {
                    throw new Error("Please log in first.");
                }

                const token = await user.getIdToken();

                const response = await fetch(`${API_URL}/preferences`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load settings.");
                }

                const preferences = data.preferences;

                setEnabled(preferences.enabled);
                setDailyReminderTime(preferences.dailyReminderTime);
                setTaskReminderEnabled(preferences.taskReminderEnabled);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        loadPreferences();
    }, []);

    // Save preferences
    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setMessage("");
            setError("");

            const user = auth.currentUser;

            if (!user) {
                throw new Error("Please log in first.");
            }

            const token = await user.getIdToken();

            const response = await fetch(`${API_URL}/preferences`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    enabled,
                    dailyReminderTime,
                    taskReminderEnabled,
                    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to save settings.");
            }

            setMessage("Reminder settings saved successfully!");

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const toggleClass = (checked) =>
        `relative w-12 h-6 rounded-full transition-colors duration-300 ${
            checked ? "bg-emerald-500" : "bg-slate-600"
        }`;

    if (loading) {
        return (
            <div className="flex items-center justify-center gap-3 py-12 text-slate-400">
                <Loader2 size={22} className="animate-spin text-emerald-400" />
                <span className="text-sm">Loading reminder settings...</span>
            </div>
        );
    }

    return (
        <section className="relative overflow-hidden">

            {/* Decorative Background */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-400/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative">

                {/* Heading */}
                <div className="flex items-center gap-3 mb-6">

                    <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                        <BellRing size={23} className="text-emerald-400" />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-white">
                            Study Reminder Settings
                        </h2>

                        <p className="text-slate-400 text-sm mt-1">
                            Build a consistent and productive study routine.
                        </p>
                    </div>

                </div>

                <form onSubmit={handleSave} className="space-y-5">

                    {/* Daily Reminder Toggle */}
                    <div className="flex items-center justify-between gap-4 p-4 md:p-5 rounded-2xl bg-[#101714] border border-white/5">

                        <div className="flex items-start gap-3">

                            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                                <Bell size={19} className="text-emerald-400" />
                            </div>

                            <div>
                                <p className="text-white font-semibold">
                                    Enable Daily Reminders
                                </p>

                                <p className="text-slate-500 text-sm mt-1">
                                    Receive daily notifications to stay consistent.
                                </p>
                            </div>

                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label="Enable daily reminders"
                            onClick={() => setEnabled(!enabled)}
                            className={`${toggleClass(enabled)} shrink-0`}
                        >
                            <span
                                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                                    enabled ? "translate-x-6" : "translate-x-0"
                                }`}
                            />
                        </button>

                    </div>

                    {/* Reminder Time */}
                    <div className={`p-4 md:p-5 rounded-2xl bg-[#101714] border border-white/5 transition-opacity ${
                        !enabled ? "opacity-50" : ""
                    }`}>

                        <div className="flex items-center gap-3 mb-4">

                            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center">
                                <Clock size={19} className="text-emerald-400" />
                            </div>

                            <div>
                                <p className="text-white font-semibold">
                                    Daily Reminder Time
                                </p>

                                <p className="text-slate-500 text-sm mt-1">
                                    Choose when you want to be reminded.
                                </p>
                            </div>

                        </div>

                        <input
                            type="time"
                            value={dailyReminderTime}
                            onChange={(e) => setDailyReminderTime(e.target.value)}
                            disabled={!enabled}
                            className="w-full sm:w-auto bg-[#18231E] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10 transition disabled:cursor-not-allowed"
                        />

                        <p className="text-xs text-slate-500 mt-3 flex items-center gap-2">
                            <Moon size={14} />
                            Your selected time uses your local timezone.
                        </p>

                    </div>

                    {/* Task Reminder Toggle */}
                    <div className={`flex items-center justify-between gap-4 p-4 md:p-5 rounded-2xl bg-[#101714] border border-white/5 transition-opacity ${
                        !enabled ? "opacity-50" : ""
                    }`}>

                        <div className="flex items-start gap-3">

                            <div className="w-10 h-10 rounded-xl bg-emerald-400/10 flex items-center justify-center shrink-0">
                                <CalendarCheck size={19} className="text-emerald-400" />
                            </div>

                            <div>
                                <p className="text-white font-semibold">
                                    Task Reminders
                                </p>

                                <p className="text-slate-500 text-sm mt-1">
                                    Get reminders about pending tasks scheduled for today.
                                </p>
                            </div>

                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-checked={taskReminderEnabled}
                            aria-label="Enable task reminders"
                            disabled={!enabled}
                            onClick={() => setTaskReminderEnabled(!taskReminderEnabled)}
                            className={`${toggleClass(taskReminderEnabled)} shrink-0 disabled:cursor-not-allowed`}
                        >
                            <span
                                className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                                    taskReminderEnabled ? "translate-x-6" : "translate-x-0"
                                }`}
                            />
                        </button>

                    </div>

                    {/* Success Message */}
                    {message && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-400/10 border border-emerald-400/20 animate-fade-in">
                            <CheckCircle2 size={19} className="text-emerald-400 shrink-0" />
                            <p className="text-sm text-emerald-300">{message}</p>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-400/20 animate-fade-in">
                            <AlertCircle size={19} className="text-red-400 shrink-0" />
                            <p className="text-sm text-red-300">{error}</p>
                        </div>
                    )}

                    {/* Save Button */}
                    <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center justify-center gap-2 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-6 py-3.5 rounded-xl font-bold transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20"
                    >
                        {saving ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Save Reminder Settings
                            </>
                        )}
                    </button>

                </form>

            </div>
        </section>
    );
}

export default ReminderSettings;

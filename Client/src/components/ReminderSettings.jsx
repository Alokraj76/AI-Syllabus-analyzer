
import { useEffect, useState } from "react";
import { Clock, Bell, Save } from "lucide-react";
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

    if (loading) {
        return (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-6 text-slate-400">
                Loading reminder settings...
            </div>
        );
    }

    return (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 mt-6">

            <div className="flex items-center gap-3 mb-5">
                <Bell size={24} className="text-blue-400" />

                <div>
                    <h2 className="text-xl font-bold text-white">
                        Study Reminder Settings
                    </h2>

                    <p className="text-slate-400 text-sm">
                        Customize when SyllabusAI reminds you to study.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-5">

                {/* Daily Reminders */}
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                        <p className="text-white font-medium">
                            Enable Daily Reminders
                        </p>

                        <p className="text-slate-400 text-sm">
                            Receive daily study notifications.
                        </p>
                    </div>

                    <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) => setEnabled(e.target.checked)}
                        className="w-5 h-5 accent-blue-500"
                    />
                </label>

                {/* Reminder Time */}
                <div>
                    <label className="block text-white font-medium mb-2">
                        Daily Reminder Time
                    </label>

                    <div className="flex items-center gap-3">
                        <Clock size={20} className="text-blue-400" />

                        <input
                            type="time"
                            value={dailyReminderTime}
                            onChange={(e) => setDailyReminderTime(e.target.value)}
                            disabled={!enabled}
                            className="bg-slate-800 border border-slate-700 text-white rounded-lg p-3 disabled:opacity-50"
                        />
                    </div>
                </div>

                {/* Task Reminders */}
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                        <p className="text-white font-medium">
                            Task Reminders
                        </p>

                        <p className="text-slate-400 text-sm">
                            Remind me about pending tasks scheduled for today.
                        </p>
                    </div>

                    <input
                        type="checkbox"
                        checked={taskReminderEnabled}
                        onChange={(e) => setTaskReminderEnabled(e.target.checked)}
                        disabled={!enabled}
                        className="w-5 h-5 accent-blue-500"
                    />
                </label>

                {message && (
                    <p className="text-green-400 text-sm">{message}</p>
                )}

                {error && (
                    <p className="text-red-400 text-sm">{error}</p>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-3 rounded-lg text-white font-semibold"
                >
                    <Save size={18} />
                    {saving ? "Saving..." : "Save Reminder Settings"}
                </button>

            </form>
        </section>
    );
}

export default ReminderSettings;

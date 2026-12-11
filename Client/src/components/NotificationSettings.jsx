
import { useState } from "react";
import { enablePushNotifications } from "../services/notificationService";

function NotificationSettings() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleEnableNotifications = async () => {
        try {
            setLoading(true);
            setMessage("");
            setError("");

            const result = await enablePushNotifications();

            setMessage(result.message);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mt-6">
            <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">🔔</span>
                <h2 className="text-xl font-semibold text-white">
                    Browser Notifications
                </h2>
            </div>

            <p className="text-slate-400 mb-5">
                Enable notifications to receive your daily study reminders
                and stay on track with your learning goals.
            </p>

            <button
                onClick={handleEnableNotifications}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg font-medium"
            >
                {loading ? "Enabling..." : "Enable Notifications"}
            </button>

            {message && (
                <p className="text-green-400 mt-4">{message}</p>
            )}

            {error && (
                <p className="text-red-400 mt-4">{error}</p>
            )}
        </div>
    );
}

export default NotificationSettings;

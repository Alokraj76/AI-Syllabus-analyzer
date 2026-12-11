
import { useState } from "react";
import {
    Bell,
    BellRing,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ArrowRight
} from "lucide-react";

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
        <div className="relative overflow-hidden">

            {/* Decorative Background */}
            <div className="absolute -top-20 -right-20 w-48 h-48 bg-emerald-400/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative">

                {/* Heading */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">

                    <div className="flex items-center gap-3">

                        <div className="w-12 h-12 rounded-xl bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center">
                            <BellRing
                                size={23}
                                className="text-emerald-400"
                            />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-white">
                                Browser Notifications
                            </h2>

                            <p className="text-xs text-slate-500 mt-1">
                                Stay connected with your learning progress
                            </p>
                        </div>

                    </div>

                    <span className="w-fit flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 px-3 py-1.5 rounded-full">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Push Notifications
                    </span>

                </div>

                {/* Description */}
                <p className="text-slate-400 text-sm leading-relaxed mb-6 max-w-2xl">
                    Enable browser notifications to receive study reminders,
                    important updates, and alerts that help you maintain a
                    consistent learning routine.
                </p>

                {/* Features */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">

                    <div className="flex items-start gap-3 bg-[#101714] border border-white/5 rounded-xl p-4">
                        <Bell
                            size={19}
                            className="text-emerald-400 mt-0.5 shrink-0"
                        />

                        <div>
                            <p className="text-sm font-semibold text-slate-200">
                                Study Reminders
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                                Get notified about your scheduled study sessions.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 bg-[#101714] border border-white/5 rounded-xl p-4">
                        <ShieldCheck
                            size={19}
                            className="text-emerald-400 mt-0.5 shrink-0"
                        />

                        <div>
                            <p className="text-sm font-semibold text-slate-200">
                                Stay Updated
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                                Receive important learning notifications.
                            </p>
                        </div>
                    </div>

                </div>

                {/* Enable Button */}
                <button
                    onClick={handleEnableNotifications}
                    disabled={loading}
                    className="group flex items-center justify-center gap-2 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 px-6 py-3 rounded-xl font-bold transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20"
                >
                    {loading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Enabling...
                        </>
                    ) : (
                        <>
                            <BellRing size={18} />
                            Enable Notifications
                            <ArrowRight
                                size={17}
                                className="group-hover:translate-x-1 transition-transform"
                            />
                        </>
                    )}
                </button>

                {/* Success Message */}
                {message && (
                    <div className="flex items-start gap-3 mt-5 p-4 rounded-xl bg-emerald-400/10 border border-emerald-400/20 animate-fade-in">
                        <CheckCircle2
                            size={19}
                            className="text-emerald-400 shrink-0 mt-0.5"
                        />

                        <p className="text-sm text-emerald-300">
                            {message}
                        </p>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="flex items-start gap-3 mt-5 p-4 rounded-xl bg-red-500/10 border border-red-400/20 animate-fade-in">
                        <AlertCircle
                            size={19}
                            className="text-red-400 shrink-0 mt-0.5"
                        />

                        <p className="text-sm text-red-300">
                            {error}
                        </p>
                    </div>
                )}

                {/* Privacy Note */}
                <p className="text-xs text-slate-500 mt-5 flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    You can manage browser notification permissions anytime.
                </p>

            </div>
        </div>
    );
}

export default NotificationSettings;

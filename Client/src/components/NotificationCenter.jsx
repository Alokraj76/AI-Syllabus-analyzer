
import { useEffect, useState } from "react";
import {
    Bell,
    CheckCheck,
    Clock,
    BookOpen,
    X,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    Loader2,
    BellRing
} from "lucide-react";

import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api/notifications";

function NotificationCenter() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    const getToken = async () => {
        const user = auth.currentUser;

        if (!user) {
            throw new Error("Please log in first.");
        }

        return user.getIdToken();
    };

    // Fetch notifications
    const fetchNotifications = async (isRefresh = false) => {
        try {
            setLoading(true);
            setError("");

            if (isRefresh) setRefreshing(true);

            const token = await getToken();

            const response = await fetch(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load notifications."
                );
            }

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);

        } catch (err) {
            console.error("Notification fetch error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Fetch on mount and every 30 seconds
    useEffect(() => {
        fetchNotifications();

        const interval = setInterval(fetchNotifications, 30000);

        return () => clearInterval(interval);
    }, []);

    // Mark one notification as read
    const markAsRead = async (id) => {
        try {
            const token = await getToken();

            const response = await fetch(`${API_URL}/${id}/read`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to mark as read.");
            }

            setNotifications((previous) =>
                previous.map((item) =>
                    item._id === id
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));

        } catch (err) {
            console.error("Mark as read error:", err);
            setError(err.message);
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            const token = await getToken();

            const response = await fetch(`${API_URL}/read-all`, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to update notifications."
                );
            }

            setNotifications((previous) =>
                previous.map((item) => ({
                    ...item,
                    isRead: true
                }))
            );

            setUnreadCount(0);

        } catch (err) {
            console.error("Mark all as read error:", err);
            setError(err.message);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="relative">

            {/* Notification Bell */}
            <button
                onClick={() => {
                    setIsOpen((previous) => !previous);

                    if (!isOpen) {
                        fetchNotifications();
                    }
                }}
                className="relative p-3 rounded-xl bg-[#18231E] border border-white/5 hover:border-emerald-400/30 hover:bg-emerald-400/10 text-slate-300 hover:text-emerald-300 transition-all duration-300"
                aria-label="Notifications"
                aria-expanded={isOpen}
            >
                <Bell size={21} />

                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center bg-emerald-500 text-slate-950 text-[10px] font-bold rounded-full border-2 border-[#101714]">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Notification Panel */}
            {isOpen && (
                <>
                    {/* Mobile overlay */}
                    <div
                        className="fixed inset-0 z-40 bg-black/30 sm:hidden"
                        onClick={() => setIsOpen(false)}
                    />

                    <div className="absolute right-0 top-14 w-[350px] sm:w-[400px] max-w-[90vw] bg-[#18231E] border border-white/10 rounded-2xl shadow-2xl shadow-black/40 z-50 overflow-hidden animate-fade-in">

                        {/* Header */}
                        <div className="flex justify-between items-center p-5 border-b border-white/5 bg-gradient-to-r from-emerald-400/5 to-transparent">

                            <div>
                                <div className="flex items-center gap-2">
                                    <BellRing
                                        size={19}
                                        className="text-emerald-400"
                                    />

                                    <h3 className="text-white font-bold text-lg">
                                        Notifications
                                    </h3>
                                </div>

                                <p className="text-slate-400 text-xs mt-1">
                                    {unreadCount} unread notification(s)
                                </p>
                            </div>

                            <div className="flex items-center gap-2">

                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        title="Mark all as read"
                                        className="p-2 rounded-lg text-emerald-400 hover:bg-emerald-400/10 transition"
                                    >
                                        <CheckCheck size={19} />
                                    </button>
                                )}

                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"
                                    aria-label="Close notifications"
                                >
                                    <X size={19} />
                                </button>

                            </div>
                        </div>

                        {/* Notification List */}
                        <div className="max-h-[420px] overflow-y-auto">

                            {/* Loading */}
                            {loading && (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <Loader2
                                        size={26}
                                        className="animate-spin text-emerald-400 mb-3"
                                    />

                                    <p className="text-slate-400 text-sm">
                                        Loading notifications...
                                    </p>
                                </div>
                            )}

                            {/* Error */}
                            {!loading && error && (
                                <div className="flex flex-col items-center text-center py-10 px-5">
                                    <AlertCircle
                                        size={30}
                                        className="text-red-400 mb-3"
                                    />

                                    <p className="text-red-300 text-sm">
                                        {error}
                                    </p>

                                    <button
                                        onClick={() => fetchNotifications(true)}
                                        className="mt-4 text-emerald-400 text-sm hover:text-emerald-300"
                                    >
                                        Try again
                                    </button>
                                </div>
                            )}

                            {/* Empty State */}
                            {!loading && !error && notifications.length === 0 && (
                                <div className="flex flex-col items-center text-center py-12 px-5">

                                    <div className="w-16 h-16 rounded-2xl bg-emerald-400/10 flex items-center justify-center mb-4">
                                        <Bell
                                            size={30}
                                            className="text-emerald-400"
                                        />
                                    </div>

                                    <p className="text-white font-semibold">
                                        You're all caught up!
                                    </p>

                                    <p className="text-slate-400 text-sm mt-2">
                                        Your study reminders and updates will appear here.
                                    </p>

                                </div>
                            )}

                            {/* Notification Items */}
                            {!loading && !error && notifications.map((item) => (
                                <div
                                    key={item._id}
                                    className={`p-4 border-b border-white/5 hover:bg-white/[0.03] transition-all ${
                                        !item.isRead
                                            ? "bg-emerald-400/[0.04]"
                                            : ""
                                    }`}
                                >
                                    <div className="flex gap-3">

                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                            item.isRead
                                                ? "bg-white/5"
                                                : "bg-emerald-400/10"
                                        }`}>
                                            <BookOpen
                                                size={19}
                                                className={
                                                    item.isRead
                                                        ? "text-slate-400"
                                                        : "text-emerald-400"
                                                }
                                            />
                                        </div>

                                        <div className="flex-1 min-w-0">

                                            <div className="flex justify-between gap-2">

                                                <h4 className="text-white font-semibold text-sm break-words">
                                                    {item.title}
                                                </h4>

                                                {!item.isRead && (
                                                    <span className="w-2 h-2 bg-emerald-400 rounded-full mt-1 shrink-0 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                                                )}

                                            </div>

                                            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
                                                {item.message}
                                            </p>

                                            <div className="flex items-center justify-between mt-3 gap-2">

                                                <span className="text-slate-500 text-xs flex items-center gap-1">
                                                    <Clock size={12} />
                                                    {formatDate(item.createdAt)}
                                                </span>

                                                {!item.isRead ? (
                                                    <button
                                                        onClick={() => markAsRead(item._id)}
                                                        className="text-emerald-400 hover:text-emerald-300 text-xs font-semibold transition"
                                                    >
                                                        Mark as read
                                                    </button>
                                                ) : (
                                                    <span className="text-slate-600 text-xs flex items-center gap-1">
                                                        <CheckCircle2 size={12} />
                                                        Read
                                                    </span>
                                                )}

                                            </div>

                                        </div>

                                    </div>
                                </div>
                            ))}

                        </div>

                        {/* Footer */}
                        <div className="p-4 text-center border-t border-white/5 bg-[#101714]/50">

                            <button
                                onClick={() => fetchNotifications(true)}
                                disabled={refreshing}
                                className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 text-sm font-semibold disabled:opacity-50 transition"
                            >
                                <RefreshCw
                                    size={15}
                                    className={refreshing ? "animate-spin" : ""}
                                />
                                {refreshing ? "Refreshing..." : "Refresh notifications"}
                            </button>

                        </div>

                    </div>
                </>
            )}

        </div>
    );
}

export default NotificationCenter;


import { useEffect, useState } from "react";
import { Bell, CheckCheck, Clock, BookOpen, X } from "lucide-react";
import { auth } from "../services/firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api/notifications";

function NotificationCenter() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const getToken = async () => {
        const user = auth.currentUser;

        if (!user) {
            throw new Error("Please log in first.");
        }

        return user.getIdToken();
    };

    // Fetch notifications
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const token = await getToken();

            const response = await fetch(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load notifications.");
            }

            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);

        } catch (err) {
            console.error("Notification fetch error:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Fetch notifications on component mount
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
                throw new Error(data.message || "Unable to update notifications.");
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
                className="relative p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition"
                aria-label="Notifications"
            >
                <Bell size={22} />

                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 flex items-center justify-center bg-red-500 text-white text-xs rounded-full">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Notification Panel */}
            {isOpen && (
                <div className="absolute right-0 top-14 w-[350px] sm:w-[400px] max-w-[90vw] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">

                    {/* Header */}
                    <div className="flex justify-between items-center p-4 border-b border-slate-700">

                        <div>
                            <h3 className="text-white font-bold text-lg">
                                Notifications
                            </h3>

                            <p className="text-slate-400 text-xs mt-1">
                                {unreadCount} unread notification(s)
                            </p>
                        </div>

                        <div className="flex items-center gap-2">

                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    title="Mark all as read"
                                    className="text-blue-400 hover:text-blue-300"
                                >
                                    <CheckCheck size={20} />
                                </button>
                            )}

                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-slate-400 hover:text-white"
                            >
                                <X size={20} />
                            </button>

                        </div>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[420px] overflow-y-auto">

                        {loading && (
                            <p className="text-center text-slate-400 py-8">
                                Loading notifications...
                            </p>
                        )}

                        {!loading && error && (
                            <p className="text-center text-red-400 p-5">
                                {error}
                            </p>
                        )}

                        {!loading && !error && notifications.length === 0 && (
                            <div className="text-center py-10 px-5">
                                <Bell
                                    size={35}
                                    className="mx-auto text-slate-600 mb-3"
                                />

                                <p className="text-white font-medium">
                                    No notifications yet
                                </p>

                                <p className="text-slate-400 text-sm mt-1">
                                    Your study reminders will appear here.
                                </p>
                            </div>
                        )}

                        {!loading && !error && notifications.map((item) => (
                            <div
                                key={item._id}
                                className={`p-4 border-b border-slate-800 hover:bg-slate-800/70 transition ${
                                    !item.isRead ? "bg-blue-500/5" : ""
                                }`}
                            >
                                <div className="flex gap-3">

                                    <div className="bg-blue-500/10 p-2 rounded-lg h-fit">
                                        <BookOpen
                                            size={20}
                                            className="text-blue-400"
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0">

                                        <div className="flex justify-between gap-2">
                                            <h4 className="text-white font-semibold text-sm">
                                                {item.title}
                                            </h4>

                                            {!item.isRead && (
                                                <span className="w-2 h-2 bg-blue-500 rounded-full mt-1 shrink-0" />
                                            )}
                                        </div>

                                        <p className="text-slate-400 text-sm mt-1">
                                            {item.message}
                                        </p>

                                        <div className="flex items-center justify-between mt-3">

                                            <span className="text-slate-500 text-xs flex items-center gap-1">
                                                <Clock size={12} />
                                                {formatDate(item.createdAt)}
                                            </span>

                                            {!item.isRead && (
                                                <button
                                                    onClick={() => markAsRead(item._id)}
                                                    className="text-blue-400 hover:text-blue-300 text-xs font-medium"
                                                >
                                                    Mark as read
                                                </button>
                                            )}

                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                    </div>

                    {/* Footer */}
                    <div className="p-3 text-center border-t border-slate-700">
                        <button
                            onClick={fetchNotifications}
                            className="text-blue-400 hover:text-blue-300 text-sm font-medium"
                        >
                            Refresh notifications
                        </button>
                    </div>

                </div>
            )}
        </div>
    );
}

export default NotificationCenter;

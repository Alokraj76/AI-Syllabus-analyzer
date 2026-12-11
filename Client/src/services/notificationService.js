
import { auth } from "./firebase";

const API_URL = "https://ai-syllabus-analyzer.onrender.com/api/notifications";

// Convert VAPID public key to Uint8Array
function urlBase64ToUint8Array(base64String) {
    const padding = "=".repeat((4 - base64String.length % 4) % 4);

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from(
        [...rawData].map((char) => char.charCodeAt(0))
    );
}

// Register service worker and subscribe to push notifications
export const enablePushNotifications = async () => {
    try {
        if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
            throw new Error("Push notifications are not supported by this browser.");
        }

        const user = auth.currentUser;

        if (!user) {
            throw new Error("Please log in first.");
        }

        const publicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;

        if (!publicKey) {
            throw new Error("VAPID public key is missing.");
        }

        const permission = await Notification.requestPermission();

        if (permission !== "granted") {
            throw new Error("Notification permission was not granted.");
        }

        const registration = await navigator.serviceWorker.register("/sw.js");

        await navigator.serviceWorker.ready;

        let subscription = await registration.pushManager.getSubscription();

        if (!subscription) {
            subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey)
            });
        }

        const token = await user.getIdToken();

        const response = await fetch(`${API_URL}/subscribe`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                subscription: subscription.toJSON()
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save push subscription.");
        }

        return {
            success: true,
            message: "Browser notifications enabled successfully!"
        };

    } catch (error) {
        console.error("Push notification error:", error);
        throw error;
    }
};

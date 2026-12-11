
import webpush from "web-push";
import ReminderPreference from "../models/ReminderPreference.js";

webpush.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
);

const sendPushNotification = async (userId, payload) => {
    try {
        const preferences = await ReminderPreference.findOne({
            userId
        });

        if (!preferences || !preferences.enabled ||
            !preferences.pushSubscription) {
            return false;
        }

        await webpush.sendNotification(
            preferences.pushSubscription,
            JSON.stringify(payload)
        );

        return true;

    } catch (error) {
        console.error("Push notification error:", error);

        // Remove expired or invalid subscriptions
        if (error.statusCode === 404 || error.statusCode === 410) {
            await ReminderPreference.updateOne(
                { userId },
                { $set: { pushSubscription: null } }
            );
        }

        return false;
    }
};

export default sendPushNotification;

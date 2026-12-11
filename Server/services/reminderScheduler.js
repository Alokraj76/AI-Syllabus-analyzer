
import cron from "node-cron";
import ReminderPreference from "../models/ReminderPreference.js";
import Notification from "../models/Notification.js";
import StudyPlan from "../models/StudyPlan.js";
import sendPushNotification from "./pushNotificationServices.js";

const startReminderScheduler = () => {
    cron.schedule("* * * * *", async () => {
        try {
            const now = new Date();

            const preferences = await ReminderPreference.find({
                enabled: true,
                taskReminderEnabled: true
            });

            for (const preference of preferences) {
                const timezone = preference.timezone || "Asia/Kolkata";

                const localTime = new Intl.DateTimeFormat("en-GB", {
                    timeZone: timezone,
                    hour: "2-digit",
                    minute: "2-digit",
                    hourCycle: "h23"
                }).format(now);

                if (localTime !== preference.dailyReminderTime) {
                    continue;
                }

                const localDate = new Intl.DateTimeFormat("en-CA", {
                    timeZone: timezone,
                    year: "numeric",
                    month: "2-digit",
                    day: "2-digit"
                }).format(now);

                const plans = await StudyPlan.find({
                    userId: preference.userId
                });

                for (const plan of plans) {
                    const todaysTasks = plan.tasks.filter((task) => {
                        const taskDate = new Intl.DateTimeFormat("en-CA", {
                            timeZone: timezone,
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit"
                        }).format(new Date(task.date));

                        return (
                            taskDate === localDate &&
                            task.status === "pending"
                        );
                    });

                    if (todaysTasks.length === 0) {
                        continue;
                    }

                    const dedupeKey =
                        `daily-${preference.userId}-${plan._id}-${localDate}`;

                    const alreadyExists = await Notification.exists({
                        dedupeKey
                    });

                    if (alreadyExists) {
                        continue;
                    }

                    const notification = await Notification.create({
                        userId: preference.userId,
                        title: "Time to study!",
                        message: `You have ${todaysTasks.length} pending study task(s) scheduled for today.`,
                        type: "study_reminder",
                        relatedPlanId: plan._id,
                        dedupeKey,
                        scheduledFor: now,
                        sentAt: now
                    });

                    // Send actual browser push notification
                    await sendPushNotification(preference.userId, {
                        title: notification.title,
                        body: notification.message,
                        url: "/dashboard"
                    });

                    console.log(
                        `Study reminder created for user ${preference.userId}`
                    );
                }
            }
        } catch (error) {
            console.error("Reminder scheduler error:", error.message);
        }
    });

    console.log("Study reminder scheduler started.");
};

export default startReminderScheduler;

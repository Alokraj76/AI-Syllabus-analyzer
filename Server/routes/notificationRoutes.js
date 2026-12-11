
import express from "express";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getReminderPreferences,
  updateReminderPreferences,
  savePushSubscription,
  sendTestPushNotification
} from "../controllers/notificationController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require Firebase authentication
router.use(protect);

// Notifications
router.get("/", getNotifications);
router.patch("/:id/read", markNotificationAsRead);
router.patch("/read-all", markAllNotificationsAsRead);

// Reminder preferences
router.get("/preferences", getReminderPreferences);
router.put("/preferences", updateReminderPreferences);

// Browser push subscription
router.post("/subscribe", savePushSubscription);
router.post("/test", sendTestPushNotification);
export default router;

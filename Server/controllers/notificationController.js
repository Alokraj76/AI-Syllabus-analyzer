
import Notification from "../models/Notification.js";
import ReminderPreference from "../models/ReminderPreference.js";
import sendPushNotification from "../services/pushNotificationServices.js";
// Get all notifications for the logged-in user
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      userId: req.user.uid
    }).sort({ createdAt: -1 });

    const unreadCount = await Notification.countDocuments({
      userId: req.user.uid,
      isRead: false
    });

    res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark a notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.uid
      },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    res.status(200).json({
      success: true,
      notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.uid, isRead: false },
      { isRead: true }
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get reminder preferences
export const getReminderPreferences = async (req, res) => {
  try {
    let preferences = await ReminderPreference.findOne({
      userId: req.user.uid
    });

    if (!preferences) {
      preferences = await ReminderPreference.create({
        userId: req.user.uid
      });
    }

    res.status(200).json({
      success: true,
      preferences
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update reminder preferences
export const updateReminderPreferences = async (req, res) => {
  try {
    const {
      enabled,
      dailyReminderTime,
      timezone,
      taskReminderEnabled
    } = req.body;

    if (
      dailyReminderTime !== undefined &&
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(dailyReminderTime)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid reminder time. Use HH:MM format."
      });
    }

    const preferences = await ReminderPreference.findOneAndUpdate(
      { userId: req.user.uid },
      {
        $set: {
          ...(enabled !== undefined && { enabled }),
          ...(dailyReminderTime !== undefined && { dailyReminderTime }),
          ...(timezone !== undefined && { timezone }),
          ...(taskReminderEnabled !== undefined && { taskReminderEnabled })
        },
        $setOnInsert: { userId: req.user.uid }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    res.status(200).json({
      success: true,
      preferences
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Save browser push subscription
export const savePushSubscription = async (req, res) => {
  try {
    const { subscription } = req.body;

    if (
      !subscription ||
      !subscription.endpoint ||
      !subscription.keys?.p256dh ||
      !subscription.keys?.auth
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid push subscription"
      });
    }

    const preferences = await ReminderPreference.findOneAndUpdate(
      { userId: req.user.uid },
      {
        $set: { pushSubscription: subscription },
        $setOnInsert: { userId: req.user.uid }
      },
      {
        new: true,
        upsert: true
      }
    );

    res.status(200).json({
      success: true,
      message: "Push subscription saved successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// Send a test browser push notification
export const sendTestPushNotification = async (req, res) => {
    try {
        const success = await sendPushNotification(req.user.uid, {
            title: "SyllabusAI Test Notification 🔔",
            body: "Great! Your browser push notifications are working.",
            url: "/dashboard"
        });

        if (!success) {
            return res.status(400).json({
                success: false,
                message: "No active push subscription found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Test push notification sent successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
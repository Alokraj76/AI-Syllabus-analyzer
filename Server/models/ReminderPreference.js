
import mongoose from "mongoose";

const reminderPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true
    },
    enabled: {
      type: Boolean,
      default: true
    },
    dailyReminderTime: {
      type: String,
      default: "09:00"
    },
    timezone: {
      type: String,
      default: "Asia/Kolkata"
    },
    taskReminderEnabled: {
      type: Boolean,
      default: true
    },
    pushSubscription: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    }
  },
  { timestamps: true }
);

const ReminderPreference = mongoose.model(
  "ReminderPreference",
  reminderPreferenceSchema
);

export default ReminderPreference;

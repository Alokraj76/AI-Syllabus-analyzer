
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true
    },
    dedupeKey: {
    type: String,
    unique: true,
    sparse: true
    },
    title: {
      type: String,
      required: true
    },
    message: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ["study_reminder", "task_reminder", "general"],
      default: "general"
    },
    relatedPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudyPlan",
      default: null
    },
    relatedTaskId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    },
    scheduledFor: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    },
    sentAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;

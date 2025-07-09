import mongoose, { Schema, models } from "mongoose";

const notificationSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    read: {
      type: Array,
      required: false,
    },
    deleted: {
        type: Array,
      required: false,
    },
    url: {
      type: String,
      required: false,
      default: "",
    },
    type: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
  { collection: "notifications" }
);

const Notifications =
  models.Notifications || mongoose.model("Notifications", notificationSchema);
export default Notifications;

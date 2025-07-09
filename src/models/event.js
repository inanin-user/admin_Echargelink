import mongoose, { Schema, models, model } from "mongoose";

// Define the Event schema
const eventSchema = new Schema(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    color: {
      type: String,
      required: true,
    },
  },
  { timestamps: true, collection: "hr-event" }
);

// Create the Event model
const Event = models.Event || model("Event", eventSchema);
export default Event;

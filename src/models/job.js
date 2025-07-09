import mongoose, { Schema, models } from "mongoose";

const jobSchema = new Schema(
  {
    client: {
      type: String,
      required: true,
    },
    position: {
        type: String,
        required: true,
    },
    education: {
        type: String,
        required: false,
        default: ""
    },
    experience: {
        type: String,
        required: false,
        default: ""
    },
    companyProfile: {
        type: String,
        required: false,
        default: ""
    },
    responsibility: {
        type: String,
        required: false,
        default: ""
    },
    requirement: {
        type: String,
        required: false,
        default: ""
    },
    status: {
        type: String,
        enum: ["active", "hidden"],
        required: true
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    }
  },
  { timestamps: true },
  { collection: "jobs" }
);

const Job = models.Job || mongoose.model("Job", jobSchema);
export default Job;

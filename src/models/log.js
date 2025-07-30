import mongoose, { Schema, models } from "mongoose";

const logSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    page: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    // client: {
    //   type: String,
    //   required: true,
    // }
  },
  { timestamps: true },
  { collection: "logs" }
);

const Log = models.Log || mongoose.model("Log", logSchema);
export default Log;

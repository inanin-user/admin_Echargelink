import mongoose, { Schema, models } from "mongoose";

const newsletterSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: false,
    },
    content: {
      type: String,
      required: false,
    },
    selectedTypes: {
      type: [String],
      default: [],
    },
    recipients: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
  { collection: "newsletter" }
);

const NewsLetter =
  models.NewsLetter || mongoose.model("NewsLetter", newsletterSchema);
export default NewsLetter;

import mongoose, { Schema, models } from "mongoose";

const newsletterSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    client: {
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
    recipients: {
      type: {
        prospects: Boolean,
        customers: Boolean,
        suppliers: Boolean,
        customList: [String],
      },
      required: true,
    },
  },
  { timestamps: true },
  { collection: "newsletter" }
);

const NewsLetter =
  models.NewsLetter || mongoose.model("NewsLetter", newsletterSchema);
export default NewsLetter;

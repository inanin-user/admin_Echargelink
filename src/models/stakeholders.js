import mongoose, { Schema, models } from "mongoose";

const stakeholderSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    name: {
      type: {
        english: { type: String, required: true },
        chinese: { type: String },
      },
      required: true,
    },
    phoneNumber: {
      type: String,
      required: false,
      default: "",
    },
    address: {
      type: {
        english: { type: String },
        chinese: { type: String },
      },
      required: false,
      default: "",
    },
    client: {
      type: String,
      required: false,
      default: "",
    },
    additionalContact: {
      type: [
        {
          name: String,
          phoneNumber: String,
        },
      ],
      required: false,
    },
    image: {
      type: String,
      required: false,
    },
    type: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
  { collection: "stakeholders" }
);

// Create compound index for email + client + type to ensure uniqueness
stakeholderSchema.index({ email: 1, client: 1, type: 1 }, { unique: true });

const Stakeholders =
  models.Stakeholders || mongoose.model("Stakeholders", stakeholderSchema);
export default Stakeholders;

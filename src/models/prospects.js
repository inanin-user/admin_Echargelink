import mongoose, { Schema, models } from "mongoose";

const prospectSchema = new Schema(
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
  },
  { timestamps: true },
  { collection: "prospects" }
);

const Prospects =
  models.Prospects || mongoose.model("Prospects", prospectSchema);
export default Prospects;

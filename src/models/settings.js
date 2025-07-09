import mongoose, { Schema, models } from "mongoose";
import { BiPaperPlane } from "react-icons/bi";

const settingsSchema = new Schema(
  {
    email: {
      type: String,
      required: false,
    },
    phoneNumber: {
      type: String,
      required: false,
    },
    address: {
      type: String,
      required: false,
    },
    aboutUs: {
      type: String,
      required: false,
    },
    aboutUsImage: {
      type: String,
      required: false,
    },
    contactUsImage: {
      type: String,
      required: false,
    },
    companyImage: {
      type: String,
      required: false,
    },
    companyName: {
      type: String,
      required: false,
    },
    facebookUrl: {
      type: String,
      required: false,
    },
    instagramUrl: {
      type: String,
      required: false,
    },
    whatsappCountryCode: {
      type: String,
      required: false,
    },
    whatsappNumber: {
      type: String,
      required: false
    }
  },
  { timestamps: true, collection: "settings" }
);

const Settings = models.Settings || mongoose.model("Settings", settingsSchema);
export default Settings;

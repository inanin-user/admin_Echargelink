import mongoose, { Schema, models } from "mongoose";
import { BiPaperPlane } from "react-icons/bi";

const footerItemSchema = new Schema(
  {
    // Don't use _id, use a custom id field instead
    id: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: false } // Disable automatic _id generation
);

const footerColumnSchema = new Schema(
  {
    // Don't use _id, use a custom id field
    id: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true,
    },
    items: [footerItemSchema],
  },
  { _id: false } // Disable automatic _id generation
);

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
    },
    footerColumns: {
      type: [footerColumnSchema],
      // default: [
      //   { title: "COMPANY", items: [] },
      //   { title: "SHOP", items: [] },
      //   { title: "HELP", items: [] }
      // ]
    }
  },
  { timestamps: true, collection: "settings" }
);

const Settings = models.Settings || mongoose.model("Settings", settingsSchema);
export default Settings;

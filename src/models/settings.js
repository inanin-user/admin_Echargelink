import mongoose, { Schema, models } from "mongoose";

const footerItemSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },
    titleEn: {
      type: String,
      required: true,
    },
    titleCn: {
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
  { _id: false }
);

const footerColumnSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },
    titleEn: {
      type: String,
      required: true,
    },
    titleCn: {
      type: String,
      required: true,
    },
    items: [footerItemSchema],
  },
  { _id: false }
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
    addressCn: {
      type: String,
      required: false,
    },
    aboutUs: {
      type: String,
      required: false,
    },
    aboutUsCn: {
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
      required: false,
    },
    membershipPoint: {
      type: Boolean,
      required: false,
    },
    footerColumns: {
      type: [footerColumnSchema],
      // default: [
      //   { title: "COMPANY", items: [] },
      //   { title: "SHOP", items: [] },
      //   { title: "HELP", items: [] }
      // ]
    },
  },
  { timestamps: true, collection: "settings" }
);

const Settings = models.Settings || mongoose.model("Settings", settingsSchema);
export default Settings;

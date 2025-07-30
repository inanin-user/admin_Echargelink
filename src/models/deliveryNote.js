import mongoose, { Schema, models } from "mongoose";

const deliveryNoteSchema = new Schema(
  {
    customerInfo: {
      email: { type: String, required: true },
      name: {
        english: { type: String, required: true },
        chinese: { type: String },
      },
      phoneNumber: { type: String },
      address: {
        english: { type: String },
        chinese: { type: String },
      },
    },
    deliveryNumber: {
      type: Number,
      required: true,
    },
    products: {
      type: Array,
      required: true,
    },
    tax: {
      type: Number,
      required: true,
      default: 0,
    },
    delivery: {
      type: {
        name: {
          type: String,
        },
        rate: {
          type: Number,
        },
      },
      required: true,
      default: {
        name: "",
        rate: 0,
      },
    },
    discount: {
      type: {
        value: { type: Number },
        reason: { type: String },
      },
      required: true,
      default: {
        value: 0,
        reason: "",
      },
    },
    total: {
      type: Number,
      required: true,
    },
    // client: {
    //   type: String,
    //   required: false,
    //   default: "",
    // },
    appendix: {
      type: String,
      required: false,
      default: "",
    },
  },
  { timestamps: true },
  { collection: "deliveryNote" }
);

const DeliveryNote =
  models.DeliveryNote || mongoose.model("DeliveryNote", deliveryNoteSchema);
export default DeliveryNote;

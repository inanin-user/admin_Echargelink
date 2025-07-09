import mongoose, { Schema, models } from "mongoose";

const quotationsSchema = new Schema(
  {
    name: {
      type: Object,
      required: true,
    },
    quotationNumber: {
      type: Number,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    products: {
      type: Array,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    tax: {
      type: Number,
      required: true,
      default: 0,
    },
    discount: {
      type: Object,
      required: true,
      default: {},
    },
    total: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    terms: {
      type: String,
      required: false,
      default: "",
    },
    notes: {
      type: String,
      required: false,
      default: "",
    },
    appendix: {
      type: String,
      required: false,
      default: "",
    },
    status: {
      type: String,
      required: true,
      default: "draft",
    },
    phoneNumber: {
      type: String,
      required: false,
    },
    address: {
      type: Object,
      required: false,
    },
    client: {
      type: String,
      default: "",
    },
    validDate: {
      type: Date,
      required: true,
      default: new Date(),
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
  },
  { timestamps: true },
  { collection: "quotations" }
);

const Quotations =
  models.Quotations || mongoose.model("Quotations", quotationsSchema);
export default Quotations;

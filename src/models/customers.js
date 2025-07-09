import mongoose, { Schema, models } from "mongoose";

const customerSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
    },
    name: {
      type: Object,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: false,
      default: "",
    },
    address: {
      type: Object,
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
    customerImage: {
      type: String,
      required: false,
    },
  },
  { timestamps: true },
  { collection: "customers" }
);

const Customers =
  models.Customers || mongoose.model("Customers", customerSchema);
export default Customers;

import mongoose, { Schema, models } from "mongoose";

const supplierSchema = new Schema(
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
    supplierImage: {
      type: String,
      required: false,
    },
  },
  { timestamps: true },
  { collection: "suppliers" }
);

const Suppliers =
  models.Suppliers || mongoose.model("Suppliers", supplierSchema);
export default Suppliers;

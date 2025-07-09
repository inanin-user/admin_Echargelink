import mongoose, { Schema, models } from "mongoose";

const warehouseSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: false,
      default: ""
    },
    location: {
        type: String,
        required: false,
        default: ""
    },
    client: {
      type: String,
      required: false,
      default: ""
    }
  },
  { timestamps: true },
  { collection: "warehouses" }
);

const Warehouses = models.Warehouses || mongoose.model("Warehouses", warehouseSchema);
export default Warehouses;

import mongoose, { Schema, models } from "mongoose";

const clientSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    useWarehouseInventory: {
      type: Boolean,
      required: true,
      default: false
    }
  },
  { timestamps: true },
  { collection: "clients" }
);

const Client = models.Client || mongoose.model("Client", clientSchema);
export default Client;

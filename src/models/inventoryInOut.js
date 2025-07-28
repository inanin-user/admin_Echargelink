import mongoose, { Schema, models } from "mongoose";

const inventoryInOutSchema = new Schema(
  {
    productId: {
      type: String,
      required: true,
    },
    productName: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    oldQuantity: {
      type: Number,
      required: true,
    },
    newQuantity: {
      type: Number,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
  },
  { timestamps: true }
);

const InventoryInOut =
  models.InventoryInOut ||
  mongoose.model("InventoryInOut", inventoryInOutSchema);
export default InventoryInOut;

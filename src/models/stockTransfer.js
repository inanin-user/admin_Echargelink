import mongoose, { Schema, models } from "mongoose";

const stockTransferSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    sku: {
      type: String,
      required: false,
    },
    productId: {
      type: String,
      required: true,
    },
    variant: { type: String, required: false },
    client: {
      type: String,
      required: true,
    },
    transferFrom: {
      type: { warehouseCode: String, quantity: Number },
      required: true,
    },
    transferTo: {
      type: [{ warehouseCode: String, quantity: Number }],
      required: true,
    },
    confirmed: {
      type: Boolean,
      required: true,
    },
    manageVariants: { type: Boolean, required: true },
  },
  { timestamps: true },
  { collection: "stocktransfer" }
);

const StockTransfer =
  models.StockTransfer || mongoose.model("StockTransfer", stockTransferSchema);
export default StockTransfer;

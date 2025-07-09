import mongoose, { Schema, models } from "mongoose";

const stockTakeSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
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
    initialQuantity: {
      type: Number,
      required: false,
    },
    quantity: {
      type: Number,
      required: false,
    },
    initialWarehouseQuantity: {
      type: [
        {
          warehouseCode: String,
          quantity: Number,
        },
      ],
      required: false,
    },
    warehouseQuantity: {
      type: [
        {
          warehouseCode: String,
          quantity: Number,
        },
      ],
      required: false,
    },
    client: {
      type: String,
      required: true,
    },
    useWarehouseInventory: {
      type: Boolean,
      required: true,
    },
  },
  { timestamps: true },
  { collection: "stocktake" }
);

const StockTake =
  models.StockTake || mongoose.model("StockTake", stockTakeSchema);
export default StockTake;

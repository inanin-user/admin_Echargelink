import mongoose, { Schema, models } from "mongoose";

const serialKeySchema = new Schema({
  key: { type: String, required: true },
  isAssigned: { type: Boolean, default: false },
  assignedAt: { type: Date, default: null },
  assignedTo: { type: String, default: null },
});

const warehouseInventorySchema = new Schema({
  warehouseCode: { type: String, required: true },
  inventory: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
});

const variantSchema = new Schema({
  id: { type: String, required: true },
  variantOptions: { type: [String], default: [] },
  price: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  inventory: { type: Number, default: 0 },
  visibility: { type: Boolean, default: true },
  cost: { type: Number, default: 0 },
  sku: { type: String, default: "" },
  warehouseInventory: { type: [warehouseInventorySchema], default: [] },
});

const productSchema = new Schema(
  {
    showInStore: {
      type: Boolean,
      required: true,
    },
    storeDisplayOrder: {
      type: Number,
      default: null,
      min: 1,
      max: 5,
    },
    sortOrder: {
      type: Number,
      default: null,
      min: 1,
    },
    images: {
      type: [String],
      default: [],
    },
    title: {
      type: String,
      required: true,
    },
    chineseTitle: {
      type: String,
      required: false,
    },
    chineseDescription: {
      type: String,
      required: false,
    },
    description: {
      type: String,
      default: "",
    },
    additionalInfo: {
      type: [Object],
      default: [],
    },
    price: {
      type: Number,
      required: true,
    },
    onSale: {
      type: Boolean,
      default: false,
    },
    onSalePrice: {
      type: Number,
      default: "",
    },
    costOfGood: {
      type: Number,
      default: "0",
    },
    productOptions: {
      type: [Object],
      default: [],
    },
    productVariants: {
      type: [variantSchema],
      default: [],
    },
    manageVariants: {
      type: Boolean,
      default: false,
    },
    variantTrackInventory: {
      type: Boolean,
      default: false,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    inventory: {
      type: Number,
      default: 0,
    },
    trackInventory: {
      type: Boolean,
      default: false,
    },
    sku: {
      type: String,
      default: "",
    },
    warehouseInventory: {
      type: [warehouseInventorySchema],
      default: [],
    },
    purchasedQuantity: {
      type: Number,
      default: 0,
    },
    client: {
      type: String,
      required: true,
    },
    serialKeys: {
      type: [serialKeySchema],
      default: [],
    },
    requiresSerialKeys: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Product = models.Product || mongoose.model("Product", productSchema);
export default Product;

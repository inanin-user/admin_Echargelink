import mongoose, { Schema, models } from "mongoose";

const ordersSchema = new Schema(
  {
    name: {
      type: Object,
      required: true,
    },
    orderNumber: {
      type: Number,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phoneNumber: {
      type: String,
      required: false,
      default: "",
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
      type: Object,
      required: true,
      default: {},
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
    fulfillment: {
      type: Boolean,
      required: true,
      default: false,
    },
    paid: {
      type: Boolean,
      required: true,
      default: false,
    },
    paymentMethod: {
      type: String,
      required: false,
    },
    orderActivity: {
      type: Array,
      required: true,
    },
    client: {
      type: String,
      required: false,
      default: "",
    },
    appendix: {
      type: String,
      required: false,
      default: "",
    },
    void: {
      type: Boolean,
      required: false,
      default: false,
    },
    voidRemark: {
      type: String,
      required: false,
      default: "",
    },
    transactionId: {
      type: String,
      required: false,
      default: "",
    },
    paypalObject: {
      type: Object,
      required: false,
    },
  },
  { timestamps: true },
  { collection: "orders" }
);

const Orders = models.Orders || mongoose.model("Orders", ordersSchema);
export default Orders;

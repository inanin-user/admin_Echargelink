import mongoose, { models, Schema } from "mongoose";

const invoiceSchema = new Schema(
  {
    quotationNumber: { type: String },
    invoiceNumber: { type: String, required: true },
    client: { type: String, required: true },
    title: { type: String, required: true },
    customerInfo: {
      email: { type: String, required: true },
      name: {
        english: { type: String, required: true },
        chinese: { type: String },
      },
      phoneNumber: { type: String },
      address: {
        english: { type: String },
        chinese: { type: String },
      },
    },
    products: {
      type: [
        {
          price: Number,
          title: String,
          itemType: String,
          quantity: Number,
          options: [{ optionName: String, optionValue: String }],
          itemInfo: {
            type: String,
            required: false,
            default: "",
          },
          sku: {
            type: String,
            required: false,
            default: "",
          },
          image: {
            type: String,
            required: false,
          },
          id: String,
        },
      ],
      required: true,
      _id: false,
    },
    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },
    paymentType: {
      type: String,
      enum: ["balance", "deposit", "installment"],
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "pending", "paid", "void"],
      default: "draft",
    },
    discount: {
      type: Object,
      required: true,
      default: {},
    },
    appendix: String,
    // Balance payment fields
    dueDate: { type: Date },
    // Deposit payment fields
    depositDetails: {
      depositPercentage: Number,
      depositAmount: Number,
      balanceAmount: Number,
      depositDueDate: Date,
      balanceDueDate: Date,
      depositStatus: {
        type: String,
        enum: ["draft", "paid", "void"],
      },
      balanceStatus: {
        type: String,
        enum: ["draft", "paid", "void"],
      },
    },

    // Installment payment fields
    installmentDetails: {
      numberOfInstallments: Number,
      frequency: {
        type: String,
        enum: ["weekly", "monthly", "quarterly"],
      },
      startDate: Date,
      installments: [
        {
          installmentNumber: String,
          dueDate: Date,
          amount: Number,
          status: {
            type: String,
            enum: ["draft", "paid", "void"],
            default: "draft",
          },
          paidDate: Date,
        },
      ],
    },
  },
  {
    timestamps: true,
  },
  { collection: "invoices" }
);

const Invoice = models.Invoice || mongoose.model("Invoice", invoiceSchema);
export default Invoice;

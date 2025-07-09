import mongoose, { Schema, models } from "mongoose";

const expenseSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    client: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
  { collection: "expenses" }
);

const Expenses = models.Expenses || mongoose.model("Expenses", expenseSchema);
export default Expenses;

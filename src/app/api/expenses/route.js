import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import Expenses from "../../../models/expenses";
import { connectMongoDB } from "../../../lib/mongodb";
export async function GET(req) {
  const currentUser = await getCurrentUser();
  await connectMongoDB();
  try {
    const expenses = await Expenses.find({ client: currentUser.client }).sort({
      createdAt: -1,
    });
    return NextResponse.json(
      {
        message: "Fetched expenses",
        expenses,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch expenses", error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    await connectMongoDB();

    const result = await Expenses.deleteMany({ _id: { $in: ids } });
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "No expenses found to delete" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        message: `${result.deletedCount} expense(s) deleted successfully`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting expenses:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();
    const { title, amount } = await req.json();

    const expense = Expenses.create({
      client: currentUser.client,
      title,
      amount,
    });

    if (!expense) {
      return NextResponse.json(
        { message: "Failed to create expense" },
        { status: 500 }
      );
    }
    return NextResponse.json(expense, { status: 201 });
  } catch (err) {
    console.error("Error creating expense:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const { title, amount, id } = await req.json();
    await connectMongoDB();

    const updatedExpense = await Expenses.findByIdAndUpdate(
      id,
      { title, amount },
      { new: true }
    );
    if (!updatedExpense) {
      return NextResponse.json(
        { message: "Expense not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: `Expense updated successfully`, expense: updatedExpense },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error updating expense:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

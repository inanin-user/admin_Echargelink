import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/expenses").Row} Row */

export async function GET(req) {
  const currentUser = await getCurrentUser();
  try {
    const expenses = await db.query(
      "SELECT id AS _id, title, amount, client, created_at AS createdAt, updated_at AS updatedAt FROM expenses WHERE client = ? ORDER BY created_at DESC",
      [currentUser.client]
    );
    return NextResponse.json({
      message: "Fetched expenses",
      expenses,
    }, { status: 200 });
  } catch (err) {
    return NextResponse.json({
      message: "Failed to fetch expenses",
      error: err.message,
    }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ message: "No ids provided" }, { status: 400 });
    }
    const placeholders = ids.map(() => "?").join(",");
    const result = await db.execute(
      `DELETE FROM expenses WHERE id IN (${placeholders})`,
      ids
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "No expenses found to delete" }, { status: 404 });
    }
    return NextResponse.json(
      {
        message: `${result.affectedRows} expense(s) deleted successfully`,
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
    const { title, amount } = await req.json();
    const result = await db.execute(
      "INSERT INTO expenses (client, title, amount) VALUES (?, ?, ?)",
      [currentUser.client, title, amount]
    );
    const [expense] = await db.query(
      "SELECT id AS _id, title, amount, client, created_at AS createdAt, updated_at AS updatedAt FROM expenses WHERE id = ?",
      [result.insertId]
    );
    if (!expense) {
      return NextResponse.json({ message: "Failed to create expense" }, { status: 500 });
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
    const result = await db.execute(
      "UPDATE expenses SET title = ?, amount = ? WHERE id = ?",
      [title, amount, id]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "Expense not found" }, { status: 404 });
    }
    const [updatedExpense] = await db.query(
      "SELECT id AS _id, title, amount, client, created_at AS createdAt, updated_at AS updatedAt FROM expenses WHERE id = ?",
      [id]
    );
    return NextResponse.json(
      { message: `Expense updated successfully`, expense: updatedExpense },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error updating expense:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

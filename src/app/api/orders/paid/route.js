import db from "@/lib/db";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/orders").OrderRow} OrderRow */
export async function POST(req) {
  try {
    const { id, paidStatusToBeChanged } = await req.json();
    const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    if (!rows || rows.length === 0) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }
    await db.query('UPDATE orders SET paid = ? WHERE id = ?', [paidStatusToBeChanged, id]);
    return NextResponse.json({ message: "Paid status updated" });
  } catch (error) {
    console.error("Error updating paid status:", error);
    return NextResponse.json({ message: "Error updating paid status" }, { status: 500 });
  }
}

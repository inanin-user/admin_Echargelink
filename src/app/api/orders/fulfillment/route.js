import db from "@/lib/db";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/orders").OrderRow} OrderRow */

export async function POST(req) {
  try {
    const { id, fulfillmentStatusToBeChanged } = await req.json();

    const [rows] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
    /** @type {OrderRow | null} */
    const order = rows[0] ?? null;

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }
    await db.execute(
      'UPDATE orders SET fulfillment = ? WHERE id = ?',
      [fulfillmentStatusToBeChanged, id]
    );
    return NextResponse.json({ message: "Fulfillment status updated" });
  } catch (error) {
    console.error("Error updating fulfillment status:", error);
    return NextResponse.json(
      { message: "Error updating fulfillment status" },
      { status: 500 }
    );
  }
}

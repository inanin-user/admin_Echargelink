import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/orders").OrdersRow} OrdersRow */

export async function GET() {
  try {
    const [orders] = await db.execute(
      `SELECT *
        FROM orders
        WHERE client = ? AND paymentMethod = ?
        ORDER BY created_at DESC`,
      ["Alalba", "cash"]
    );

    return NextResponse.json(
      { message: "Fetched Cash Sales", orders },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Cash Sales", error },
      { status: 500 }
    );
  }
}

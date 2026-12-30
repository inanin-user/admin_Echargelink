import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/quotations").QuotationRow} QuotationRow */

export async function GET(req) {
  const currentUser = await getCurrentUser();
  try {
    const rows = await db.query(
      `SELECT * FROM quotations WHERE client = ? AND valid_date < ?`,
      [currentUser.client, new Date()]
    );
    /** @type {QuotationRow[]} */
    const quotations = rows;
    return NextResponse.json({
      number: quotations.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch quotations" },
      { status: 500 }
    );
  }
}

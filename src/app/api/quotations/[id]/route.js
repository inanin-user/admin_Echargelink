import { NextResponse } from "next/server";
import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/quotations").QuotationsRow} QuotationsRow
 */

export async function DELETE(req, { params }) {
  const { id } = params;
  console.log(id);

  try {
    const result = await db.query(
      "DELETE FROM quotations WHERE id = ?",
      [id]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "Quotation not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: "Quotation deleted" });
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to delete quotation", error },
      { status: 500 }
    );
  }
}

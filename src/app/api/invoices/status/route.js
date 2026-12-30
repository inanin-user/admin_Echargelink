import db from "@/lib/db";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/invoice").InvoiceRow} InvoiceRow */
/** @typedef {import("@/mysql_types/invoice").InvoicePayload} InvoicePayload */
export async function PATCH(req) {
  const { status, id } = await req.json();
  try {
    const [rows] = await db.execute(
      `SELECT * FROM invoices WHERE id = ?`,
      [id]
    );
    /** @type {InvoiceRow | undefined} */
    const invoice = rows[0];
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    if (!status) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    await db.execute(`UPDATE invoices SET status = ? WHERE id = ?`, [status, id]);
    return NextResponse.json({
      message: "Invoice status updated successfully",
    });
  } catch (err) {
    console.error("Error updating invoice status:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

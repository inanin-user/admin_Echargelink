import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
/** @typedef {import("@/mysql_types/invoice").InvoiceRow} InvoiceRow */

export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    const invoices = await db.execute(
      `SELECT id AS _id, quotationNumber, invoiceNumber, client, title, customerInfo, subtotal, total, paymentType, status, discount, appendix, dueDate, depositDetails, installmentDetails, created_at, updated_at
       FROM invoices
       WHERE client = ? AND status = 'paid'
       ORDER BY created_at DESC`,
      [currentUser.client]
    );
    return NextResponse.json(invoices);
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const { id } = await req.json();

    const [invoice] = await db.execute(
      `SELECT id AS _id, quotationNumber, invoiceNumber, client, title, customerInfo, subtotal, total, paymentType, status, discount, appendix, dueDate, depositDetails, installmentDetails, created_at, updated_at
       FROM invoices
       WHERE id = ?`,
      [id]
    );

    if (!invoice) {
      return NextResponse.json(
        {
          error: "Invoice not found",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return NextResponse.json(
      {
        message: error.message,
      },
      { status: 500 }
    );
  }
}

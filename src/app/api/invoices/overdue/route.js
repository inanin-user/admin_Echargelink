import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/invoice").InvoiceRow} InvoiceRow */

export async function GET(req) {
  const currentUser = await getCurrentUser();
  try {
    const balanceCount = await db.query(
      `SELECT COUNT(*) AS cnt
        FROM invoices
        WHERE client = ?
          AND payment_type = 'balance'
          AND status IN ('draft', 'pending')
          AND due_date < NOW()`,
      [currentUser.client]
    );
    const depositCount = await db.query(
      `SELECT COUNT(*) AS cnt
        FROM invoices
        WHERE client = ?
          AND payment_type = 'deposit'
          AND status IN ('draft', 'pending')
          AND JSON_EXTRACT(deposit_details, '$.balance_due_date') < NOW()`,
      [currentUser.client]
    );
    const installmentCount = await db.query(
      `SELECT COUNT(*) AS cnt
        FROM invoices
        WHERE client = ?
          AND payment_type = 'installment'
          AND status IN ('draft', 'pending')
          AND JSON_EXTRACT(installment_details, '$.installments') IS NOT NULL`,
      [currentUser.client]
    );
    return NextResponse.json({
      number:
        balanceCount[0]?.cnt +
        depositCount[0]?.cnt +
        installmentCount[0]?.cnt,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

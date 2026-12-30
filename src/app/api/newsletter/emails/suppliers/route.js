import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import db from "@/lib/db";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/suppliers").SupplierRow} SupplierRow */

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    const [rows] = await db.query(
      "SELECT email FROM suppliers WHERE client = ?",
      [currentUser.client]
    );
    const emails = rows.map((row) => row.email);
    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

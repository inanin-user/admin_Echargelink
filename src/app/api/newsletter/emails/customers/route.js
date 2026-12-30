import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/customers").Customers} Customers */

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    const [customers] = await db.query(
      "SELECT email FROM customers WHERE client = ?",
      [currentUser.client]
    );

    const emails = customers.map((customer) => customer.email);

    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

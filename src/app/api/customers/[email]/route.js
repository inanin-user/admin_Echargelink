import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/customers").Row} Row */
/** @typedef {import("@/mysql_types/customers").Payload} Payload */

export async function GET(req, { params }) {
  const { email } = params;

  try {
    const [customer] = await db.execute(
      "SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, customerImage, created_at, updated_at FROM customers WHERE email = ? LIMIT 1",
      [email]
    );
    return NextResponse.json(
      { message: "Fetched Customers", customer },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Customers", error },
      { status: 500 }
    );
  }
}

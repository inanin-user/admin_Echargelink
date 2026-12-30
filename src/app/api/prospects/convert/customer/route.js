import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../../../lib/session";
import { readFileSync } from "fs";
/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */
/** @typedef {import("@/mysql_types/customers").CustomersRow} CustomersRow */
/** @typedef {import("@/mysql_types/prospects").ProspectsRow} ProspectsRow */

export async function POST(req) {
  const { email } = await req.json();
  const session = await getSession();
  const currentUserId = session?.user?.id ?? "";

  // Fetch current backend user
  const currentUserResult = await db.execute(
    "SELECT id, client FROM backend_users WHERE id = ? AND deleted_at IS NULL",
    [currentUserId]
  );
  const currentUser = currentUserResult[0];

  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const clientId = currentUser.client;

  try {
    // Find prospect
    const prospectResult = await db.execute(
      "SELECT * FROM prospects WHERE email = ? AND client = ? AND deleted_at IS NULL",
      [email, clientId]
    );
    const prospect = prospectResult[0];

    if (!prospect) {
      return NextResponse.json({ message: "Prospect not found" }, { status: 404 });
    }

    // Check if customer already exists
    const existingCustomerResult = await db.execute(
      "SELECT * FROM customers WHERE email = ? AND client = ? AND deleted_at IS NULL",
      [email, clientId]
    );
    if (existingCustomerResult.length) {
      return NextResponse.json(
        { message: "Customer email already exists" },
        { status: 409 }
      );
    }

    // Insert new customer
    const insertResult = await db.execute(
      `INSERT INTO customers (email, client, name, phone_number, address)
       VALUES (?, ?, ?, ?, ?)`,
      [
        email,
        clientId,
        prospect.name,
        prospect.phoneNumber,
        JSON.stringify(prospect.address)
      ]
    );

    return NextResponse.json({ message: "Customer created" }, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { message: "Failed to create customer", error: error.message },
      { status: 500 }
    );
  }
}

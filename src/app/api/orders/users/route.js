import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "../../../../lib/session";

/** @typedef {import("@/mysql_types/users").User} User */
/** @typedef {import("@/mysql_types/customers").Customer} Customer */

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") || "";

  const session = await getSession();
  const currentUser = session.user ?? {};

  try {
    const client = currentUser.client ?? "";

    // Fetch users matching the search criteria
    const userRows = await db.execute(
      `SELECT id AS _id, email, name, password, phoneNumber, client, points, address, additionalContact, image, created_at, updated_at
       FROM users
       WHERE client = ? AND (
         email LIKE CONCAT('%', ?, '%') OR
         name LIKE CONCAT('%', ?, '%') OR
         phoneNumber LIKE CONCAT('%', ?, '%')
       )`,
      [client, query, query, query]
    );

    /** @type {User[]} */
    const users = userRows[0];

    // Fetch customers matching the search criteria
    const customerRows = await db.execute(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, customerImage, created_at, updated_at
       FROM customers
       WHERE client = ? AND (
         email LIKE CONCAT('%', ?, '%') OR
         JSON_EXTRACT(name, '$.english') LIKE CONCAT('%', ?, '%') OR
         JSON_EXTRACT(name, '$.chinese') LIKE CONCAT('%', ?, '%') OR
         phoneNumber LIKE CONCAT('%', ?, '%')
       )`,
      [client, query, query, query, query]
    );

    /** @type {Customer[]} */
    const customers = customerRows[0];

    return NextResponse.json(
      {
        message: "Fetched Users and Customers",
        users,
        customers,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Users and Customers", error },
      { status: 500 }
    );
  }
}

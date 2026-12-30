import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/backendUser").BackendUser} BackendUser */
/** @typedef {import("@/mysql_types/customers").Customer} Customer */
/** @typedef {import("@/mysql_types/users").User} User */

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  const session = await db.query("SELECT * FROM backend_users WHERE id = ?", [request.cookies.get("session")?.value]);
  const currentUser = session[0] || {};

  try {
    const regex = `%${query}%`;
    const users = await db.query(
      `SELECT id AS _id, email, name, phone_number AS phoneNumber, client, points, created_at, updated_at FROM users WHERE client = ? AND (email LIKE ? OR name LIKE ? OR phone_number LIKE ?)`,
      [currentUser.client, regex, regex, regex]
    );
    const customers = await db.query(
      `SELECT id AS _id, email, name->>'$.english' AS nameEnglish, name->>'$.chinese' AS nameChinese, phone_number AS phoneNumber, client, created_at, updated_at FROM customers WHERE client = ? AND (email LIKE ? OR name->>'$.english' LIKE ? OR name->>'$.chinese' LIKE ? OR phone_number LIKE ?)`,
      [currentUser.client, regex, regex, regex, regex]
    );
    console.log('Found Customers:', customers.length);
    console.log('Customer Details:', customers.map(c => ({
      email: c.email,
      nameEnglish: c.nameEnglish,
      nameChinese: c.nameChinese,
      phoneNumber: c.phoneNumber
    })));
    return NextResponse.json(
      {
        message: "Fetched Users and Customers",
        users,
        customers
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

import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";

/** @typedef {import("@/mysql_types/users").Row} UserRow */
/** @typedef {import("@/mysql_types/customers").Row} CustomerRow */

export async function POST(request) {
  const { email } = await request.json();

  try {
    const currentUser = await getCurrentUser();

    // Find existing customer by email and client
    const [customerRows] = await db.query(
      `SELECT id, email, name, phoneNumber, address, client, additionalContact, customerImage FROM customers WHERE email = ? AND client = ?`,
      [email, currentUser.client]
    );
    let customer = customerRows[0] ?? null;

    if (!customer) {
      // Find user with the same email
      const [userRows] = await db.query(
        `SELECT id, email, name, phoneNumber FROM users WHERE email = ? AND client = ?`,
        [email, currentUser.client]
      );
      const user = userRows[0] ?? null;
      if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }
      // Insert new customer
      const [insertResult] = await db.query(
        `INSERT INTO customers (email, name, phoneNumber, address, client) VALUES (?, ?, ?, ?, ?)`,
        [user.email, JSON.stringify({ english: user.name, chinese: "" }), user.phoneNumber, JSON.stringify({ english: "", chinese: "" }), currentUser.client]
      );
      customer = {
        id: insertResult.insertId,
        email: user.email,
        name: { english: user.name, chinese: "" },
        phoneNumber: user.phoneNumber,
        address: { english: "", chinese: "" },
        client: currentUser.client,
        additionalContact: null,
        customerImage: null,
      };
    }

    return NextResponse.json(
      {
        name: {
          english: customer.name.english,
          chinese: customer.name.chinese,
        },
        email: customer.email,
        phoneNumber: customer.phoneNumber,
        address: {
          english: customer.address.english,
          chinese: customer.address.chinese,
        },
        additionalContact: customer.additionalContact,
        client: currentUser.client,
        customerImage: customer.customerImage,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in customer creation:", error);
    return NextResponse.json({ message: "Failed to add customer", error }, { status: 500 });
  }
}

import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";
/** @typedef {import("@/mysql_types/customers").CustomersRow} CustomersRow */
/** @typedef {import("@/mysql_types/users").UsersRow} UsersRow */

export async function POST(request) {
  const { email } = await request.json();
  try {
    const currentUser = await getCurrentUser();
    // Find customer by email and client
    const [customerRows] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, customerImage
       FROM customers WHERE email = ? AND client = ?`,
      [email, currentUser.client]
    );
    let customer = customerRows[0];
    if (!customer) {
      // Find user
      const [userRows] = await db.query(
        `SELECT id AS _id, email, name, phoneNumber, address FROM users WHERE email = ? AND client = ?`,
        [email, currentUser.client]
      );
      const user = userRows[0];
      if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
      }
      // Create new customer
      const [insertResult] = await db.query(
        `INSERT INTO customers (email, name, phoneNumber, address, client)
         VALUES (?, ?, ?, ?, ?)`,
        [user.email, JSON.stringify({ english: user.name, chinese: "" }), user.phoneNumber, JSON.stringify({ english: "", chinese: "" }), currentUser.client]
      );
      const newCustomerId = insertResult.insertId;
      const [newCustomerRows] = await db.query(
        `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, customerImage
         FROM customers WHERE id = ?`,
        [newCustomerId]
      );
      customer = newCustomerRows[0];
    }
    return NextResponse.json(
      {
        name: {
          english: customer.name && customer.name.english,
          chinese: customer.name && customer.name.chinese,
        },
        email: customer.email,
        phoneNumber: customer.phoneNumber,
        address: {
          english: customer.address && customer.address.english,
          chinese: customer.address && customer.address.chinese,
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

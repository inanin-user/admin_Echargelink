import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/customers").CustomersRow} CustomersRow */

export async function POST(request) {
  const {
    email,
    name,
    phoneNumber,
    address,
    additionalContact,
    customerImage,
  } = await request.json();
  const currentUser = await getCurrentUser();

  try {
    // Validate name
    if (name?.english === "" && name?.chinese === "") {
      return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }

    // Validate additional contacts
    const hasIncompleteContacts = additionalContact?.some(
      (contact) => !contact.name || !contact.phoneNumber
    );
    if (hasIncompleteContacts) {
      return NextResponse.json(
        {
          message:
            "Please fill in both name and phone number for all additional contacts",
        },
        { status: 400 }
      );
    }

    // Update the customer information
    const [updatedCustomer] = await db.query(
      `UPDATE customers
       SET name = ?, phoneNumber = ?, address = ?, additionalContact = ?, customerImage = ?
       WHERE email = ? AND client = ?
       LIMIT 1`,
      [JSON.stringify(name), phoneNumber, JSON.stringify(address), JSON.stringify(additionalContact), customerImage || null, email, currentUser.client]
    );

    // Fetch the updated row
    const [row] = await db.query(
      `SELECT * FROM customers WHERE email = ? AND client = ? LIMIT 1`,
      [email, currentUser.client]
    );

    if (!row) {
      return NextResponse.json({ message: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json(row, { status: 200 });
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json(
      { message: "Failed to update customer", error },
      { status: 500 }
    );
  }
}

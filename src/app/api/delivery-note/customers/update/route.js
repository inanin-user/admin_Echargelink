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
    if (name?.english === "" && name?.chinese === "") {
      return NextResponse.json(
        { message: "Name is required" },
        { status: 400 }
      );
    }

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

    const [updatedCustomer] = await db.execute(
      `SELECT
        id AS _id,
        email,
        name,
        phoneNumber,
        address,
        client,
        additionalContact,
        customerImage,
        created_at,
        updated_at
      FROM customers
      WHERE email = ? AND client = ?`,
      [email, currentUser.client]
    );

    if (!updatedCustomer) {
      return NextResponse.json(
        { message: "Customer not found" },
        { status: 404 }
      );
    }

    await db.execute(
      `UPDATE customers SET
        name = ?,
        phoneNumber = ?,
        address = ?,
        additionalContact = ?,
        customerImage = ?
      WHERE email = ? AND client = ?`,
      [
        JSON.stringify(name),
        phoneNumber,
        JSON.stringify(address),
        JSON.stringify(additionalContact),
        customerImage ?? null,
        email,
        currentUser.client
      ]
    );

    return NextResponse.json(updatedCustomer, { status: 200 });
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json(
      { message: "Failed to update customer", error },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/customers").Customer} Customer */
/** @typedef {import("@/mysql_types/customers").CustomerPayload} CustomerPayload */

export async function GET(req) {
  try {
    const [customers] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, customerImage, created_at, updated_at
       FROM customers
       WHERE client = ?`,
      ["Alalba"]
    );

    return NextResponse.json({
      message: "Fetched Customers",
      customers,
    }, {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json({
      message: "Failed to fetch Customers",
      error,
    }, {
      status: 500,
    });
  }
}

export async function DELETE(req) {
  try {
    const { email } = await req.json();
    const [result] = await db.query(
      `DELETE FROM customers WHERE email = ?`,
      [email]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "No customer found to delete" },
        { status: 404 }
      );
    }
    return NextResponse.json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    return NextResponse.json(
      { message: "Failed to delete customer", error },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const user = await req.json();
    const [exists] = await db.query(
      `SELECT COUNT(*) AS cnt FROM customers WHERE email = ? AND client = ?`,
      [user.email, "Alalba"]
    );
    if (exists.cnt > 0) {
      return NextResponse.json(
        { message: "Customer already exists" },
        { status: 500 }
      );
    }
    if (!user.email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }
    const hasIncompleteContacts = user.additionalContact.some(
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
    const importUser = {
      name: {
        english: user.name.english,
        chinese: user.name.chinese,
      },
      email: user.email,
      address: {
        english: user.address.english,
        chinese: user.address.chinese,
      },
      phoneNumber: user.phoneNumber,
      additionalContact: user.additionalContact,
      client: "Alalba",
      customerImage: user.tempImageFileName || null,
    };
    const [result] = await db.query(
      `INSERT INTO customers (email, name, phoneNumber, address, client, additionalContact, customerImage)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        importUser.email,
        JSON.stringify(importUser.name),
        importUser.phoneNumber,
        JSON.stringify(importUser.address),
        importUser.client,
        JSON.stringify(importUser.additionalContact),
        importUser.customerImage,
      ]
    );
    const newCustomer = {
      _id: result.insertId,
      ...importUser,
      created_at: new Date(),
      updated_at: new Date(),
    };
    return NextResponse.json(
      {
        message: "Customer created",
        customer: newCustomer,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { message: "Failed to create customer", error },
      { status: 500 }
    );
  }
}

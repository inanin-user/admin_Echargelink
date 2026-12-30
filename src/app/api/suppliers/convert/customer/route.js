import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../../../lib/session";
import BackendUser from "../../../../../models/BackendUser";
import path from "path";
import fs from "fs/promises";

/** @typedef {import("@/mysql_types/suppliers").Supplier} Supplier */
/** @typedef {import("@/mysql_types/customers").Customer} Customer */

export async function POST(req) {
  try {
    const { email } = await req.json();
    const session = await getSession();
    const currentUser = await BackendUser.findById(session.user ? session.user.id : "");

    if (!currentUser) {
      return NextResponse.json(
        { message: "User not authenticated" },
        { status: 401 }
      );
    }

    // Find supplier by email and client
    const supplierRow = await db.query(
      `SELECT * FROM suppliers WHERE email = ? AND client = ? LIMIT 1`,
      [email, currentUser.client]
    );
    const supplier = supplierRow[0];

    if (!supplier) {
      return NextResponse.json(
        { message: "Supplier not found" },
        { status: 404 }
      );
    }

    // Check if customer already exists
    const customerRow = await db.query(
      `SELECT * FROM customers WHERE email = ? AND client = ? LIMIT 1`,
      [email, currentUser.client]
    );
    if (customerRow[0]) {
      return NextResponse.json(
        { message: "Customer email already exists" },
        { status: 409 }
      );
    }

    let customerImage = "";
    if (supplier.supplierImage) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/suppliers/convert/customer`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceImage: supplier.supplierImage,
              sourceDir: "suppliers",
              destDir: "customers",
              prefix: "customer",
            }),
          }
        );
        if (!response.ok) {
          throw new Error(`File handler API error: ${response.statusText}`);
        }
        const data = await response.json();
        customerImage = data.newFileName || "";
      } catch (error) {
        console.error("Error calling file handler API:", error);
        customerImage = "";
      }
    }

    // Insert new customer
    await db.execute(
      `INSERT INTO customers (email, client, name, phoneNumber, address, customerImage) VALUES (?, ?, ?, ?, ?, ?)`,
      [email, currentUser.client, JSON.stringify(supplier.name), supplier.phoneNumber, JSON.stringify(supplier.address), customerImage]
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

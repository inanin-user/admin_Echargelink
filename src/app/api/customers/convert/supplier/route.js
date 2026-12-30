import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../../../lib/session"; // Your session logic

/**
 * @typedef {import("@/mysql_types/customers").CustomerRow} CustomerRow
 * @typedef {import("@/mysql_types/backendUsers").BackendUserRow} BackendUserRow
 * @typedef {import("@/mysql_types/suppliers").SupplierRow} SupplierRow
 */

export async function POST(req) {
  try {
    const { email } = await req.json();

    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "User not authenticated" }, { status: 401 });
    }

    // Get current user from MySQL
    const [userRows] = await db.execute(
      "SELECT * FROM backend_users WHERE id = ? LIMIT 1",
      [session.user.id]
    );
    /** @type {BackendUserRow | undefined} */
    const currentUser = userRows[0];
    if (!currentUser) {
      return NextResponse.json({ message: "User not authenticated" }, { status: 401 });
    }

    // Find customer
    const [customerRows] = await db.execute(
      "SELECT * FROM customers WHERE email = ? AND client = ? LIMIT 1",
      [email, currentUser.client]
    );
    /** @type {CustomerRow | undefined} */
    const customer = customerRows[0];
    if (!customer) {
      return NextResponse.json({ message: "Customer not found" }, { status: 404 });
    }

    // Check if supplier already exists
    const [supplierExistsRows] = await db.execute(
      "SELECT 1 FROM suppliers WHERE email = ? AND client = ? LIMIT 1",
      [email, currentUser.client]
    );
    if (supplierExistsRows.length > 0) {
      return NextResponse.json({ message: "Supplier email already exists" }, { status: 409 });
    }

    let supplierImage = "";
    if (customer.customerImage) {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/customers/convert/supplier`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceImage: customer.customerImage,
              sourceDir: "customers",
              destDir: "suppliers",
              prefix: "supplier",
            }),
          }
        );
        if (!response.ok) {
          throw new Error(`File handler API error: ${response.statusText}`);
        }
        const data = await response.json();
        supplierImage = data.newFileName || "";
      } catch (error) {
        console.error("Error calling file handler API:", error);
        supplierImage = "";
      }
    }

    // Insert new supplier
    await db.execute(
      "INSERT INTO suppliers (email, client, name, phone_number, address, supplier_image) VALUES (?, ?, ?, ?, ?, ?)",
      [
        email,
        currentUser.client,
        JSON.stringify(customer.name),
        customer.phoneNumber || "",
        JSON.stringify(customer.address || {}),
        supplierImage,
      ]
    );

    return NextResponse.json({ message: "Supplier created" }, { status: 201 });
  } catch (error) {
    console.error("Error creating supplier:", error);
    return NextResponse.json(
      { message: "Failed to create supplier", error: error.message },
      { status: 500 }
    );
  }
}

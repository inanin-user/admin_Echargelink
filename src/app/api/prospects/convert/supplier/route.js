import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../../../lib/session";
import type { Supplier } from "@/mysql_types/suppliers";
import type { Prospect } from "@/mysql_types/prospects";
import type { BackendUser } from "@/mysql_types/backendUser";

/**
 * @typedef {import("@/mysql_types/suppliers").Supplier} Supplier
 * @typedef {import("@/mysql_types/prospects").Prospect} Prospect
 * @typedef {import("@/mysql_types/backendUser").BackendUser} BackendUser
 */

export async function POST(req) {
  const { email } = await req.json();
  const session = await getSession();
  const client = session?.user?.client ?? "";
  const currentUserId = session?.user?.id ?? "";

  try {
    // Get current user
    const [userRows] = await db.query<BackendUser[]>(
      `SELECT id, client FROM backend_users WHERE id = ?`,
      [currentUserId]
    );
    const currentUser = userRows[0];

    // Find prospect
    const [prospectRows] = await db.query<Prospect[]>(
      `SELECT * FROM prospects WHERE email = ? AND client = ?`,
      [email, currentUser.client]
    );
    const prospect = prospectRows[0];

    // Check if supplier exists
    const [supplierRows] = await db.query<Readonly<Supplier>[]>(
      `SELECT id FROM suppliers WHERE email = ? AND client = ?`,
      [email, currentUser.client]
    );
    if (supplierRows.length > 0) {
      return NextResponse.json({ message: "Supplier email already exists" }, {
        status: 409
      });
    }

    // Insert new supplier
    await db.query(
      `INSERT INTO suppliers (email, client, name, phoneNumber, address) VALUES (?, ?, ?, ?, ?)`,
      [
        email,
        currentUser.client,
        prospect?.name,
        prospect?.phoneNumber,
        prospect?.address
      ]
    );

    return NextResponse.json({ message: "Supplier created" }, { status: 201 });
  } catch (error) {
    console.error("Error creating supplier:", error);
    return NextResponse.json(
      { message: "Failed to create supplier", error },
      { status: 500 }
    );
  }
}

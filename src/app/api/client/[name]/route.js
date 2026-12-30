import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/client").ClientRow} ClientRow */

export async function GET(req, { params }) {
  try {
    const { name } = params;
    const [rows] = await db.query(
      `SELECT id AS _id, name, useWarehouseInventory, created_at, updated_at
       FROM clients
       WHERE name = ?`,
      [name]
    );
    const client = rows[0] || null;
    return NextResponse.json({ message: "Fetched Clients", clients: client }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch Clients", error }, { status: 500 });
  }
}

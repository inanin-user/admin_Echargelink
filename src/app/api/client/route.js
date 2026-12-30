import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/client").Client} ClientRow */
/** @typedef {import("@/mysql_types/client").ClientPayload} ClientPayload */

export async function GET(req) {
  try {
    const [rows] = await db.query(`SELECT id AS _id, name, useWarehouseInventory, created_at, updated_at FROM clients`);
    return NextResponse.json({ message: "Fetched Clients", clients: rows }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch Clients", error }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const clientPayload = /** @type {ClientPayload} */ (await req.json());
    const [existing] = await db.query(`SELECT id FROM clients WHERE name = ?`, [clientPayload.name]);
    if (existing.length > 0) {
      return NextResponse.json({ message: "Client name already exists" }, { status: 500 });
    }
    if (clientPayload.name === "") {
      return NextResponse.json({ message: "Client name is required" }, { status: 400 });
    }
    const [result] = await db.query(`INSERT INTO clients (name, useWarehouseInventory) VALUES (?, ?)`, [clientPayload.name, false]);
    const newClient = { _id: result.insertId, name: clientPayload.name, useWarehouseInventory: false, created_at: new Date(), updated_at: new Date() };
    return NextResponse.json({ message: "Client created", client: newClient }, { status: 201 });
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json({ message: "Failed to create client", error }, { status: 500 });
  }
}

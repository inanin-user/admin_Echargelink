import { NextResponse } from "next/server";
import db from "@/lib/db";
/**
 * @typedef {import("@/mysql_types/stakeholderType").StakeholderTypeRow} StakeholderTypeRow
 * @typedef {import("@/mysql_types/stakeholderType").StakeholderTypePayload} StakeholderTypePayload
 */

// Get all stakeholder types
export async function GET() {
  try {
    const [rows] = await db.execute('SELECT id AS _id, name, created_at, updated_at FROM stakeholder_types');
    console.log(rows);

    return NextResponse.json({ types: rows }, { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholder types:", error);
    return NextResponse.json(
      { message: "Failed to fetch stakeholder types", error },
      { status: 500 }
    );
  }
}

// Add a new stakeholder type
export async function POST(req) {
  try {
    const body = await req.json();
    const { name } = /** @type {StakeholderTypePayload} */ (body);
    const [insertResult] = await db.execute(
      'INSERT INTO stakeholder_types (name, created_at, updated_at) VALUES (?, NOW(), NOW())',
      [name]
    );
    const insertedId = insertResult.insertId;
    const [rows] = await db.execute('SELECT id AS _id, name, created_at, updated_at FROM stakeholder_types WHERE id = ?', [insertedId]);
    const newType = rows[0];

    return NextResponse.json(
      { message: "Stakeholder type created", type: newType },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating stakeholder type:", error);
    return NextResponse.json(
      { message: "Failed to create stakeholder type", error },
      { status: 500 }
    );
  }
}

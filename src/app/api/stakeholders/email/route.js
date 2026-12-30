import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/stakeholders").Stakeholder} Stakeholder */

export async function POST(request) {
  try {
    const { types } = await request.json();
    console.log(types);

    const placeholders = types.map(() => "?").join(", ");
    const sql = `SELECT email FROM stakeholders WHERE type IN (${placeholders})`;
    const [rows] = await db.query(sql, types);

    const emails = rows.map(row => row.email);
    return NextResponse.json(emails);
  } catch (error) {
    console.error("Error fetching stakeholder emails:", error);
    return NextResponse.json({ error: "Failed to fetch emails" }, { status: 500 });
  }
}

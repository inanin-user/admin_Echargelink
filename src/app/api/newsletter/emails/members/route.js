import db from "@/lib/db";
import { NextResponse } from "next/server";

/**
 * @typedef {import("@/mysql_types/users").User} User
 */

export async function GET() {
  try {
    const rows = await db.query(
      `SELECT email FROM users WHERE email IS NOT NULL AND email <> ''`
    );

    const emails = rows.map(row => row.email);

    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/prospects").ProspectsRow} ProspectsRow */

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    const prospects = await db.query(
      `SELECT email FROM prospects WHERE client = ?`,
      [currentUser.client]
    );
    const emails = prospects.map((row) => row.email);
    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

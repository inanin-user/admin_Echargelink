import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/newsletter").NewsletterRow} NewsletterRow */

export async function GET() {
  const currentUser = await getCurrentUser();
  try {
    const query = `SELECT id, subject, created_at FROM newsletter WHERE username = ? ORDER BY created_at DESC`;
    const newsletters = await db.execute(query, [currentUser.username]);
    if (!newsletters || newsletters.length === 0) {
      return NextResponse.json({ message: "No newsletters found" }, { status: 200 });
    }
    return NextResponse.json({ newsletters }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch newsletters" }, { status: 500 });
  }
}

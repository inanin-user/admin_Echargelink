import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/newsletter").NewsletterRow} NewsletterRow */

export async function POST(req) {
  const currentUser = await getCurrentUser();
  const { recipients, subject, content, selectedTypes } = await req.json();
  try {
    const sql = `INSERT INTO newsletter (username, subject, content, selected_types, recipients, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, NOW(), NOW())`;
    const values = [
      currentUser.username,
      subject,
      content,
      JSON.stringify(selectedTypes),
      JSON.stringify(recipients),
    ];
    const result = await db.query(sql, values);
    const newsletterId = result.insertId;
    if (newsletterId) {
      return NextResponse.json(
        { message: "Newsletter sent successfully", id: newsletterId },
        { status: 200 }
      );
    }
  } catch (err) {
    console.error("Error sending newsletter:", err);
    return NextResponse.json(
      { message: "Error sending newsletter" },
      { status: 500 }
    );
  }
}

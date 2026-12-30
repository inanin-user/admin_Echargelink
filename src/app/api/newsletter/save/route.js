import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/newsletter").NewsletterRow} NewsletterRow */

export async function PATCH(req) {
  const { id, recipients, subject, content } = await req.json();
  try {
    const [result] = await db.execute(
      `UPDATE newsletter SET recipients = ?, subject = ?, content = ?, updated_at = NOW() WHERE id = ?`,
      [JSON.stringify(recipients), subject, content, id]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Newsletter not found" }, { status: 404 });
    }
    const [rows] = await db.execute(`SELECT id AS _id, username, subject, content, recipients, created_at, updated_at FROM newsletter WHERE id = ?`, [id]);
    const newsletter = rows[0];
    return NextResponse.json({
      message: "Newsletter updated successfully",
      newsletter,
    });
  } catch (err) {
    console.error("Error updating newsletter:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

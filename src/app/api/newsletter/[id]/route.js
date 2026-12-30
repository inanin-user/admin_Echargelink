import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/newsletter").NewsletterRow} NewsletterRow */

export async function GET(req, { params }) {
  const { id } = params;
  const currentUser = await getCurrentUser();

  try {
    const newsletterRows = await db.execute(
      "SELECT id AS _id, username, subject, content, selectedTypes, recipients, created_at, updated_at FROM newsletter WHERE id = ?",
      [id]
    );
    const newsletter = newsletterRows[0];

    if (!newsletter) {
      return NextResponse.json({ error: "Newsletter not found" }, { status: 404 });
    }
    if (newsletter.username !== currentUser.username) {
      return NextResponse.json({ error: "Unauthorized to view this newsletter" }, { status: 401 });
    }
    return NextResponse.json({ newsletter }, { status: 200 });
  } catch (err) {
    console.error("Error fetching newsletter:", err);
    return NextResponse.json({ error: "An error occurred while fetching newsletter" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { id } = params;
  const currentUser = await getCurrentUser();

  try {
    const newsletterRows = await db.execute(
      "SELECT username FROM newsletter WHERE id = ?",
      [id]
    );
    const newsletter = newsletterRows[0];
    if (!newsletter) {
      return NextResponse.json({ error: "Newsletter not found" }, { status: 404 });
    }
    if (newsletter.username !== currentUser.username) {
      return NextResponse.json({ error: "Unauthorized to view this newsletter" }, { status: 401 });
    }
    const deleteRows = await db.execute("DELETE FROM newsletter WHERE id = ?", [id]);
    if (deleteRows.affectedRows !== 1) {
      return NextResponse.json({ error: "Failed to delete newsletter" }, { status: 500 });
    }
    return NextResponse.json({ message: "Newsletter deleted successfully" }, { status: 200 });
  } catch (err) {
    console.error("Error deleting newsletter:", err);
    return NextResponse.json({ error: "An error occurred while deleting newsletter" }, { status: 500 });
  }
}

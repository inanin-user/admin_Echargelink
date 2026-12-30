import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/attachment").AttachmentRow} AttachmentRow */

const uploadDir = require("path").join(process.cwd(), "/public/uploads");

async function deleteAttachment(id) {
  try {
    const attachment = await db.query('SELECT * FROM hr_attachments WHERE id = ?', [id]);
    if (!attachment[0]) {
      return NextResponse.json({ error: "Attachment not found" }, { status: 404 });
    }
    const filePath = require("path").join(
      uploadDir,
      `${attachment[0].id}${require("path").extname(attachment[0].file_name)}`
    );
    await require("fs/promises").unlink(filePath);
    await db.query('DELETE FROM hr_attachments WHERE id = ?', [id]);
    return NextResponse.json({ message: "Attachment deleted successfully!" });
  } catch (error) {
    console.error("Error deleting attachment:", error);
    return NextResponse.json({ error: "Error deleting attachment", details: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const { id } = await request.json();
  if (!id) {
    return NextResponse.json({ error: "Attachment ID is required" }, { status: 400 });
  }
  return deleteAttachment(id);
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Attachment ID is required" }, { status: 400 });
  }
  return deleteAttachment(id);
}
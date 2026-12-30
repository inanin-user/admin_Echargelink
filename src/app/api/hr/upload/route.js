import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/attachment").AttachmentPayload} AttachmentPayload */
/** @typedef {import("@/mysql_types/attachment").AttachmentRow} AttachmentRow */

const uploadDir = path.join(process.cwd(), "/public/uploads");

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const employeeId = formData.get("employeeId");

    console.log("Received file:", file?.name);
    console.log("Received employeeId:", employeeId);

    if (!file || !employeeId) {
      return NextResponse.json(
        { error: "File or employee ID is missing" },
        { status: 400 }
      );
    }

    console.log("Connecting to database...");
    const connection = await db.getConnection();
    console.log("Connected to database");

    console.log("Creating attachment entry...");
    const payload = {
      employee_id: Number(employeeId),
      file_name: file.name,
    };
    const [result] = await connection.execute(
      `INSERT INTO hr_attachments (employee_id, file_name, created_at, updated_at) VALUES (?, ?, NOW(), NOW())`,
      [payload.employee_id, payload.file_name]
    );
    const attachmentId = result.insertId;
    console.log("Attachment entry created:", attachmentId);

    const fileExtension = path.extname(file.name).toLowerCase();
    const fileName = `${attachmentId}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    console.log("Writing file to:", filePath);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);
    console.log("File written successfully");

    return NextResponse.json({
      fileUrl: `/uploads/${fileName}`,
      fileName: file.name,
      attachmentId,
    });
  } catch (error) {
    console.error("Error in file upload:", error);
    return NextResponse.json(
      { error: "Error saving file", details: error.message },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import path from "path";
import { writeFile, mkdir } from "fs/promises";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/settings").Row} SettingsRow */

export async function POST(req) {
  try {
    // Step 1: Connect to MySQL (via db helper)
    const { pool } = db;

    // Get current settings for validation or backup
    const [rows] = await pool.execute("SELECT * FROM settings LIMIT 1");
    /** @type {SettingsRow | undefined} */
    const currentSettings = rows[0];
    console.log("Current settings retrieved:", currentSettings?.companyImage);

    // Step 2: Get the uploaded file from request
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Step 3: Call the file upload route internally
    const uploadUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/settings/company-logo`;

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    const uploadResponse = await fetch(uploadUrl, {
      method: "POST",
      body: uploadFormData,
    });

    if (!uploadResponse.ok) {
      const uploadError = await uploadResponse.json();
      return NextResponse.json(
        { error: `File upload failed: ${uploadError.error}` },
        { status: uploadResponse.status }
      );
    }

    const uploadResult = await uploadResponse.json();

    // Step 4: Update MySQL with the new filename
    const fileName = uploadResult.fileName;
    const sqlUpdate = "UPDATE settings SET company_image = ?, updated_at = NOW() WHERE id = 1";
    const [result] = await pool.execute(sqlUpdate, [fileName]);
    if (result.affectedRows === 0) {
      const sqlInsert = "INSERT INTO settings (id, company_image, created_at, updated_at) VALUES (1, ?, NOW(), NOW())";
      await pool.execute(sqlInsert, [fileName]);
    }

    return NextResponse.json({
      message: "Company logo updated successfully",
      fileName,
      imageUrl: uploadResult.imageUrl,
      previousLogo: currentSettings?.companyImage || null,
    });
  } catch (error) {
    console.error("Error in company logo update:", error);
    return NextResponse.json({ error: "Error updating company logo" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const fileName = searchParams.get("fileName");

    if (!fileName) {
      return NextResponse.json({ error: "No filename provided" }, { status: 400 });
    }

    // Update database to remove image reference
    const { pool } = db;
    const sqlUpdate = "UPDATE settings SET company_image = NULL WHERE id = 1";
    const [result] = await pool.execute(sqlUpdate);
    if (result.affectedRows === 0) {
      const sqlInsert = "INSERT INTO settings (id, company_image, created_at, updated_at) VALUES (1, NULL, NOW(), NOW())";
      await pool.execute(sqlInsert);
    }

    return NextResponse.json({ message: "Image reference removed successfully" });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json({ error: "Error deleting image" }, { status: 500 });
  }
}

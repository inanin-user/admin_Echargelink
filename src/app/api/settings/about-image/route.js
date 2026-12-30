import { NextResponse } from "next/server";
import path from "path";
import { mkdir, writeFile } from "node:fs/promises";
import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/settings").SettingsRow} SettingsRow
 */

/**
 * Handles uploading an image for the "About Us" section.
 */
export async function POST(req) {
  try {
    // Step 1: Get the uploaded file from request
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Step 2: Store the file locally
    const uploadDir = path.join(process.cwd(), "public", "uploads", "about");
    await mkdir(uploadDir, { recursive: true });

    const fileName = `${Date.now()}-${file.name}`;
    const filePath = path.join(uploadDir, fileName);

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    const imageUrl = `/uploads/about/${fileName}`;

    // Step 3: Update settings in MySQL
    const currentSettingsResult = await db.execute(
      'SELECT * FROM settings WHERE id = 1 LIMIT 1'
    );
    const currentSettings = currentSettingsResult[0][0];

    await db.execute(
      'UPDATE settings SET aboutUsImage = ?, updated_at = NOW() WHERE id = 1',
      [fileName]
    );

    return NextResponse.json({
      message: "File uploaded successfully",
      fileName,
      imageUrl,
      previousAboutImage: currentSettings?.aboutUsImage || null,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Error uploading file" },
      { status: 500 }
    );
  }
}

/**
 * Handles deleting the image reference from settings.
 */
export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const fileName = searchParams.get("fileName");

    if (!fileName) {
      return NextResponse.json(
        { error: "No filename provided" },
        { status: 400 }
      );
    }

    // Update database to remove image reference
    await db.execute(
      'UPDATE settings SET aboutUsImage = NULL, updated_at = NOW() WHERE id = 1'
    );

    return NextResponse.json({ message: "Image reference removed successfully" });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { error: "Error deleting image" },
      { status: 500 }
    );
  }
}

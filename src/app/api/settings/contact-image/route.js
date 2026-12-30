import { NextResponse } from "next/server";
import path from "path";
import { writeFile, mkdir } from "fs/promises";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/settings").Row} SettingsRow */

export async function POST(req) {
  try {
    // Step 1: Retrieve current settings for validation or backup
    const [currentRows] = await db.execute("SELECT * FROM settings LIMIT 1");
    const currentSettings = currentRows[0];
    console.log(
      "Current contact settings retrieved:",
      currentSettings?.contact_us_image
    );

    // Step 2: Get the uploaded file from request
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Step 3: Call the file upload route internally
    const uploadUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/settings/contact-image`;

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
    if (currentSettings) {
      await db.execute(
        "UPDATE settings SET contact_us_image = ? WHERE id = ?",
        [uploadResult.fileName, currentSettings.id]
      );
    } else {
      await db.execute(
        "INSERT INTO settings (contact_us_image) VALUES (?)",
        [uploadResult.fileName]
      );
    }

    return NextResponse.json({
      message: "Contact image updated successfully",
      fileName: uploadResult.fileName,
      imageUrl: uploadResult.imageUrl,
      previousContactImage: currentSettings?.contact_us_image || null,
    });
  } catch (error) {
    console.error("Error in contact image update:", error);
    return NextResponse.json(
      { error: "Error updating contact image" },
      { status: 500 }
    );
  }
}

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
    const [currentRows] = await db.execute("SELECT * FROM settings LIMIT 1");
    const currentSettings = currentRows[0];

    if (currentSettings) {
      await db.execute(
        "UPDATE settings SET contact_us_image = NULL WHERE id = ?",
        [currentSettings.id]
      );
    }

    return NextResponse.json({
      message: "Image reference removed successfully",
    });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { error: "Error deleting image" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { writeFile, unlink, mkdir, rename } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import sharp from "sharp";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/customers").CustomersRow} CustomersRow */

const tempUploadDir = path.join(process.cwd(), "public", "temp_uploads");
const finalUploadDir = path.join(process.cwd(), "public", "uploads", "customers");

async function ensureDir(dir) {
  try {
    await mkdir(dir, { recursive: true });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    const buffer = await file.arrayBuffer();
    const tempFileName = `customer_${uuidv4()}${path.extname(file.name)}`;
    const tempFilePath = path.join(tempUploadDir, tempFileName);

    await ensureDir(tempUploadDir);
    const processedImageBuffer = await sharp(Buffer.from(buffer))
      .resize({
        width: 1000,
        height: 1000,
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 1 },
      })
      .toBuffer();

    await writeFile(tempFilePath, processedImageBuffer);

    return NextResponse.json({
      imageUrl: `/temp_uploads/${tempFileName}`,
      fileName: tempFileName,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json({ error: "Error uploading file" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { tempFileName, customerId } = await request.json();
    console.log(tempFileName, customerId);

    if (!tempFileName || !customerId) {
      return NextResponse.json({
        error: "Missing required information",
      }, { status: 400 });
    }

    const tempFilePath = path.join(tempUploadDir, tempFileName);
    const newFilePath = path.join(finalUploadDir, tempFileName);

    await ensureDir(finalUploadDir);
    await rename(tempFilePath, newFilePath);

    return NextResponse.json({
      message: "File finalized successfully",
      finalImageUrl: `/uploads/customers/${tempFileName}`,
    });
  } catch (error) {
    console.error("Error finalizing file:", error);
    return NextResponse.json({ error: "Error finalizing file" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("fileName");

    if (!fileName) {
      return NextResponse.json({ message: "File name is required" }, { status: 400 });
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/customers/image?fileName=${encodeURIComponent(fileName)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) {
        throw new Error(`File handler API error: ${response.statusText}`);
      }

      const data = await response.json();
      if (!data.deleted) {
        return NextResponse.json({ message: "File not found" }, { status: 404 });
      }
    } catch (error) {
      console.error("Error calling file handler API:", error);
      return NextResponse.json({ message: "Error deleting file" }, { status: 500 });
    }

    try {
      await db.execute(
        `UPDATE customers SET customerImage = NULL WHERE customerImage = ?`,
        [fileName]
      );
    } catch (error) {
      console.error("Error updating database:", error);
      return NextResponse.json({ message: "Error updating database" }, { status: 500 });
    }

    return NextResponse.json({ message: "File deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error in delete route:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

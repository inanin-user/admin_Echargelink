// app/api/products/images/route.js

import { NextResponse } from "next/server";
import { writeFile, mkdir, rename, readdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { promises as fs } from "fs";
import sharp from "sharp";

const tempUploadDir = path.join(process.cwd(), "public", "temp_uploads");
const finalUploadDir = path.join(process.cwd(), "public", "uploads");

// Helper function to ensure directories exist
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
    const tempFileName = `temp_${uuidv4()}${path.extname(file.name)}`;
    const tempFilePath = path.join(tempUploadDir, tempFileName);

    await ensureDir(tempUploadDir);

    const processedImageBuffer = await sharp(Buffer.from(buffer))
    .resize({
      width: 1000,
      height: 1000,
      fit: 'contain',  // This ensures the image fits within the bounds while maintaining aspect ratio
      background: { r: 255, g: 255, b: 255, alpha: 1 }  // White background for the empty spaces
    })
    .toBuffer();

    await writeFile(tempFilePath, processedImageBuffer);

    // await writeFile(tempFilePath, Buffer.from(buffer));

    return NextResponse.json({
      imageUrl: `${process.env.NEXT_PUBLIC_UPLOAD_URL}/temp_uploads/${tempFileName}`,
      tempFileName,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Error uploading file" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("fileName");

    if (!fileName) {
      return NextResponse.json(
        { message: "File name is required" },
        { status: 400 }
      );
    }

    const tempFilePath = path.join(tempUploadDir, fileName);
    const finalFilePath = path.join(finalUploadDir, fileName);

    console.log("Attempting to delete:", tempFilePath);

    let deleted = false;

    // Try to delete from temp directory
    try {
      await fs.unlink(tempFilePath);
      deleted = true;
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    // If not found in temp, try to delete from final directory
    if (!deleted) {
      try {
        await fs.unlink(finalFilePath);
        deleted = true;
      } catch (error) {
        if (error.code !== "ENOENT") {
          throw error;
        }
      }
    }

    if (deleted) {
      return NextResponse.json(
        { message: "File deleted successfully" },
        { status: 200 }
      );
    } else {
      return NextResponse.json({ message: "File not found" }, { status: 404 });
    }
  } catch (error) {
    console.error("Error deleting file:", error);
    return NextResponse.json(
      { message: "Error deleting file" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const { tempFileName, newFileName, productId } = await request.json();

    if (!tempFileName || !newFileName || !productId) {
      return NextResponse.json(
        { error: "Missing required information" },
        { status: 400 }
      );
    }

    const tempFilePath = path.join(tempUploadDir, tempFileName);
    const finalFileName = `${productId}_${newFileName}`;
    const newFilePath = path.join(finalUploadDir, finalFileName);

    await ensureDir(finalUploadDir);
    await rename(tempFilePath, newFilePath);

    return NextResponse.json({
      message: "File finalized successfully",
      finalImageUrl: finalFileName, // Just return the filename
    });
  } catch (error) {
    console.error("Error finalizing file:", error);
    return NextResponse.json(
      { error: "Error finalizing file" },
      { status: 500 }
    );
  }
}

// Optional: Add a GET method to retrieve all temporary images
export async function GET() {
  try {
    await ensureDir(tempUploadDir);
    const files = await readdir(tempUploadDir);
    const imageUrls = files.map((file) => `/temp_uploads/${file}`);
    return NextResponse.json({ images: imageUrls });
  } catch (error) {
    console.error("Error retrieving temporary images:", error);
    return NextResponse.json(
      { error: "Error retrieving temporary images" },
      { status: 500 }
    );
  }
}

// async function fileExistsAsync(filePath) {
//   try {
//     await fs.access(filePath);
//     return true;
//   } catch {
//     return false;
//   }
// }

import { NextResponse } from "next/server";
import { writeFile, unlink, mkdir, rename } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const tempUploadDir = path.join(process.cwd(), "public", "temp_uploads");
const finalUploadDir = path.join(process.cwd(), "public", "uploads", "sliders");

async function ensureDir(dir) {
  try {
    await mkdir(dir, { recursive: true });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
}
export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer)
    const tempFileName = `slider${uuidv4()}${path.extname(file.name)}`;
    const tempFilePath = path.join(tempUploadDir, tempFileName);

    await ensureDir(tempUploadDir);
    await writeFile(tempFilePath, buffer);

    return NextResponse.json({
      imageUrl: `/temp_uploads/${tempFileName}`,
      fileName: tempFileName,
    });
  } catch (err) {
    console.error("Error uploading file:", err);
    return NextResponse.json(
      { error: "Error uploading file" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const { fileName } = await request.json();
    console.log(fileName);

    if (!fileName) {
      return NextResponse.json(
        { error: "Missing required information" },
        { status: 400 }
      );
    }

    const tempFilePath = path.join(tempUploadDir, fileName);
    const newFilePath = path.join(finalUploadDir, fileName);

    await ensureDir(finalUploadDir);
    await rename(tempFilePath, newFilePath);

    return NextResponse.json({
      message: "File finalized successfully",
      finalImageUrl: `/uploads/sliders/${fileName}`,
    });
  } catch (error) {
    console.error("Error finalizing file:", error);
    return NextResponse.json(
      { error: "Error finalizing file" },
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

    let deleted = false;

    // Try to delete from temp directory
    try {
      await unlink(tempFilePath);
      deleted = true;
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    // If not found in temp, try to delete from final directory
    if (!deleted) {
      try {
        await Customers.updateOne(
          { customerImage: fileName },
          { $unset: { customerImage: 1 } }
        );
        await unlink(finalFilePath);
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

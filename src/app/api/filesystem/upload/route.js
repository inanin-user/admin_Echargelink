import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import fs from "fs/promises";
import path from "path";

// Configure the route segment
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const uploadDir = path.join(process.cwd(), "/public/filesystem");

async function getUniqueFilename(directory, originalName) {
  const ext = path.extname(originalName);
  const nameWithoutExt = path.basename(originalName, ext);
  let filename = originalName;
  let counter = 1;

  while (true) {
    try {
      await fs.access(path.join(directory, filename));
      filename = `${nameWithoutExt}(${counter})${ext}`;
      counter++;
    } catch {
      return filename;
    }
  }
}

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const files = formData.getAll("files");
    const filePath = formData.get("filePath");

    const userDir = path.join(uploadDir, currentUser._id.toString(), filePath);

    await fs.mkdir(userDir, { recursive: true });

    const uploadPromises = files.map(async (file) => {
      const uniqueFilename = await getUniqueFilename(userDir, file.name);
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const fileDest = path.join(userDir, uniqueFilename);
      await fs.writeFile(fileDest, buffer);

      return {
        originalName: file.name,
        savedAs: uniqueFilename,
      };
    });

    const uploadedFiles = await Promise.all(uploadPromises);

    return NextResponse.json({
      success: true,
      message: "Files uploaded successfully",
      files: uploadedFiles,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Failed to upload files" },
      { status: 500 }
    );
  }
}
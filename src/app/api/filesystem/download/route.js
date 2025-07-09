import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

const uploadDir = path.join(process.cwd(), "public", "filesystem");

export async function POST(req) {
  try {
    const { path: filePath } = await req.json();
    const currentUser = await getCurrentUser();

    const fullPath = path.join(uploadDir, currentUser._id.toString(), filePath);
    console.log("Attempting to access file:", fullPath);

    try {
      await fs.access(fullPath);
      console.log("File exists:", fullPath);
    } catch (error) {
      console.error(`File not found: ${fullPath}`, error);
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const fileBuffer = await fs.readFile(fullPath);
    console.log("File read successfully:", fullPath);

    const fileName = path.basename(filePath);
    const headers = new Headers();
    headers.set(
      "Content-Disposition",
      `attachment; filename=${encodeURIComponent(fileName)}`
    );
    headers.set("Content-Type", "application/octet-stream");

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: headers,
    });
  } catch (err) {
    console.error("Error serving file:", err);
    return NextResponse.json({ error: "Error serving file" }, { status: 500 });
  }
}

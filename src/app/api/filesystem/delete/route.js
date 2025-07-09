import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import fs from "fs/promises";
import path from "path";

const uploadDir = path.join(process.cwd(), "/public/filesystem");
export async function DELETE(req) {
  try {
    const currentUser = await getCurrentUser();
    const { path: thePath, isDirectory } = await req.json();
    const fullPath = path.join(uploadDir, currentUser._id.toString(), thePath);

    if (isDirectory) {
      // Delete directory and all its contents
      await fs.rm(fullPath, { recursive: true, force: true });
    } else {
      // Delete single file
      await fs.unlink(fullPath);
    }

    return NextResponse.json({ message: "File deleted successfully" });
  } catch (err) {
    console.error("Error deleting file:", err);
    return NextResponse.json(
      { message: "Error deleting file" },
      { status: 500 }
    );
  }
}

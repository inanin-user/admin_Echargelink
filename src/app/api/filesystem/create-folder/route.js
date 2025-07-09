import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import fs from "fs/promises";
import path from "path";

const uploadDir = path.join(process.cwd(), "/public/filesystem");

async function getFolderUniqueName(directory, folderName) {
  let finalName = folderName;
  let counter = 1;

  while (true) {
    try {
      await fs.access(path.join(directory, finalName));
      // Folder exists, try next number
      finalName = `${folderName} (${counter})`;
      counter++;
    } catch {
      // Folder doesn't exist, we can use this name
      return finalName;
    }
  }
}

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { path: filePath, name } = await req.json();

    // Create the full path including user ID
    const finalPath = path.join(
      uploadDir, 
      currentUser._id.toString(),
      filePath
    );

    // Check if folder name is valid
    if (!name || name.trim() === '') {
      return NextResponse.json(
        { error: "Invalid folder name" },
        { status: 400 }
      );
    }

    // Get unique folder name
    const uniqueFolderName = await getFolderUniqueName(finalPath, name);
    const newFolderPath = path.join(finalPath, uniqueFolderName);

    // Create the folder
    await fs.mkdir(newFolderPath, { recursive: true });

    return NextResponse.json({ 
      success: true,
      folderName: uniqueFolderName,
      message: "Folder created successfully" 
    });

  } catch (err) {
    console.error('Error creating folder:', err);
    return NextResponse.json(
      { error: "Failed to create folder" },
      { status: 500 }
    );
  }
}
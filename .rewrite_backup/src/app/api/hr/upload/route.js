import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { connectMongoDB } from "@/lib/mongodb";
import Attachment from "@/models/attachment";

const uploadDir = path.join(process.cwd(), "/public/uploads");

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const employeeId = formData.get("employeeId");

    console.log("Received file:", file?.name);
    console.log("Received employeeId:", employeeId);

    if (!file || !employeeId) {
      return NextResponse.json(
        { error: "File or employee ID is missing" },
        { status: 400 }
      );
    }

    console.log("Connecting to database...");
    await connectMongoDB();
    console.log("Connected to database");

    console.log("Creating attachment entry...");
    const attachment = new Attachment({
      employeeId,
      fileName: file.name,
    });
    await attachment.save();
    console.log("Attachment entry created:", attachment);

    const fileExtension = path.extname(file.name).toLowerCase();
    const fileName = `${attachment._id}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    console.log("Writing file to:", filePath);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);
    console.log("File written successfully");

    return NextResponse.json({
      fileUrl: `/uploads/${fileName}`,
      fileName: file.name,
      attachmentId: attachment._id,
    });
  } catch (error) {
    console.error("Error in file upload:", error);
    return NextResponse.json(
      { error: "Error saving file", details: error.message },
      { status: 500 }
    );
  }
}

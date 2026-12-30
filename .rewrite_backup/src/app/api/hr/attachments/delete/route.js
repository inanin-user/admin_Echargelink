import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Attachment from "../../../../../models/attachment";
import fs from "fs/promises";
import path from "path";

const uploadDir = path.join(process.cwd(), "/public/uploads");

async function deleteAttachment(id) {
  try {
    await connectMongoDB();

    const attachment = await Attachment.findById(id);
    if (!attachment) {
      return NextResponse.json(
        { error: "Attachment not found" },
        { status: 404 }
      );
    }

    const filePath = path.join(
      uploadDir,
      `${attachment._id}${path.extname(attachment.fileName)}`
    );
    await fs.unlink(filePath);

    await Attachment.findByIdAndDelete(id);

    return NextResponse.json({ message: "Attachment deleted successfully!" });
  } catch (error) {
    console.error("Error deleting attachment:", error);
    return NextResponse.json(
      { error: "Error deleting attachment", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const { id } = await request.json();
  if (!id) {
    return NextResponse.json(
      { error: "Attachment ID is required" },
      { status: 400 }
    );
  }
  return deleteAttachment(id);
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Attachment ID is required" },
      { status: 400 }
    );
  }
  return deleteAttachment(id);
}

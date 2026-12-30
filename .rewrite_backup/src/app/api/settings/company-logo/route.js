import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { connectMongoDB } from "../../../../lib/mongodb";
import Settings from "../../../../models/settings";

// export async function POST(req) {
//   try {
//     const formData = await req.formData();
//     const file = formData.get("file");

//     if (!file) {
//       return NextResponse.json(
//         { error: "No file uploaded" },
//         { status: 400 }
//       );
//     }

//     const bytes = await file.arrayBuffer();
//     const buffer = Buffer.from(bytes);

//     // Create uploads directory if it doesn't exist
//     const uploadDir = path.join(process.cwd(), "public", "uploads", "company");
//     await mkdir(uploadDir, { recursive: true });

//     const fileName = `${Date.now()}-${file.name}`;
//     const filePath = path.join(uploadDir, fileName);

//     await writeFile(filePath, buffer);

//     // Update settings in database
//     await connectMongoDB();
//     await Settings.findOneAndUpdate(
//       {},
//       { $set: { companyImage: fileName } },
//       { upsert: true }
//     );

//     const imageUrl = `/uploads/company/${fileName}`;

//     return NextResponse.json({
//       message: "File uploaded successfully",
//       fileName,
//       imageUrl
//     });
//   } catch (error) {
//     console.error("Error uploading file:", error);
//     return NextResponse.json(
//       { error: "Error uploading file" },
//       { status: 500 }
//     );
//   }
// }
export async function POST(req) {
  try {
    // Step 1: Connect to MongoDB first (validation/business logic)
    await connectMongoDB();

    // Get current settings for validation or backup
    const currentSettings = await Settings.findOne({});
    console.log("Current settings retrieved:", currentSettings?.companyImage);

    // Step 2: Get the uploaded file from request
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // Step 3: Call the file upload route internally
    const uploadUrl = `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/settings/company-logo`;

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

    // Step 4: Update MongoDB with the new filename
    await Settings.findOneAndUpdate(
      {},
      { $set: { companyImage: uploadResult.fileName } },
      { upsert: true }
    );

    return NextResponse.json({
      message: "Company logo updated successfully",
      fileName: uploadResult.fileName,
      imageUrl: uploadResult.imageUrl,
      previousLogo: currentSettings?.companyImage || null,
    });
  } catch (error) {
    console.error("Error in company logo update:", error);
    return NextResponse.json(
      { error: "Error updating company logo" },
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
    await connectMongoDB();
    await Settings.findOneAndUpdate(
      {},
      { $set: { companyImage: null } },
      { upsert: true }
    );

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

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import NewsLetter from "../../../../models/newsletter";

export async function PATCH(req) {
  const { id, recipients, subject, content } = await req.json();
  console.log(id);
  await connectMongoDB();
  try {
    const updatedNewsletter = await NewsLetter.findByIdAndUpdate(
      id,
      { recipients, subject, content },
      { new: true }
    );
    if (!updatedNewsletter) {
      return NextResponse.json(
        { error: "Newsletter not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      message: "Newsletter updated successfully",
      newsletter: updatedNewsletter,
    });
  } catch (err) {
    console.error("Error updating newsletter:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

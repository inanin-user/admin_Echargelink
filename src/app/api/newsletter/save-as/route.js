import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import NewsLetter from "../../../../models/newsletter";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

export async function POST(req) {
  const currentUser = await getCurrentUser();
  await connectMongoDB();
  const { recipients, subject, content, selectedTypes } = await req.json();
  try {
    const newsletter = await NewsLetter.create({
      username: currentUser.username,
      subject: subject,
      recipients,
      content,
      selectedTypes,
    });

    if (newsletter) {
      return NextResponse.json(
        { message: "Newsletter sent successfully", id: newsletter._id },
        { status: 200 }
      );
    }
  } catch (err) {
    console.error("Error sending newsletter:", err);
    return NextResponse.json(
      { message: "Error sending newsletter" },
      { status: 500 }
    );
  }
}

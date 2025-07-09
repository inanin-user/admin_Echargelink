import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import NewsLetter from "../../../../models/newsletter";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

export async function GET() {
  const currentUser = await getCurrentUser();
  await connectMongoDB();
  try {
    const newsletters = await NewsLetter.find({
      username: currentUser.username,
      client: currentUser.client,
    })
      .select("subject createdAt _id")
      .sort({ createdAt: -1 });

    if (!newsletters) {
      return NextResponse.json(
        { message: "No newsletters found" },
        { status: 200 }
      );
    }
    return NextResponse.json({ newsletters }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch newsletters" },
      { status: 500 }
    );
  }
}

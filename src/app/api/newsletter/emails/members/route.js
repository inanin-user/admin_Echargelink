import { connectMongoDB } from "../../../../../lib/mongodb";
import Users from "../../../../../models/users";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectMongoDB();

    const users = await Users.find({});
    
    // Filter out users without emails or with empty emails
    const emails = users
      .filter(user => user.email && user.email.trim() !== '')
      .map(user => user.email);

    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 
import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Users from "../../../../models/users";

export async function GET(req) {
  try {
    await connectMongoDB();
    const url = new URL(req.url);
    const email = url.searchParams.get("email");
    
    if (!email) {
      return NextResponse.json(
        { message: "Email parameter is required" },
        { status: 400 }
      );
    }
    
    const user = await Users.findOne({ email });
    
    return NextResponse.json({ 
      exists: !!user 
    });
  } catch (error) {
    console.error("Error checking user existence:", error);
    return NextResponse.json(
      { message: "Failed to check user existence", error: error.message },
      { status: 500 }
    );
  }
} 
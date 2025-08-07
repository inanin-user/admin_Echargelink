import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Stakeholders from "../../../../../models/stakeholders";
import Users from "../../../../../models/users";
import { getSession } from "../../../../../lib/session";
import BackendUser from "../../../../../models/BackendUser";

export async function POST(req) {
  try {
    await connectMongoDB();
    const { stakeholderId, password } = await req.json();
    
    // Get the current user's client
    const session = await getSession();
    const currentUser = await BackendUser.findById(
      session.user ? session.user.id : ""
    );
    
    if (!currentUser) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }
    
    // Find the stakeholder
    const stakeholder = await Stakeholders.findById(stakeholderId);
    if (!stakeholder) {
      return NextResponse.json(
        { message: "Stakeholder not found" },
        { status: 404 }
      );
    }
    
    // Check if a user with this email already exists
    const existingUser = await Users.findOne({ email: stakeholder.email });
    if (existingUser) {
      return NextResponse.json(
        { message: "A user with this email already exists" },
        { status: 409 }
      );
    }
    
    // Create the new user
    const newUser = await Users.create({
      email: stakeholder.email,
      name: stakeholder.name.english,
      password: password || "member123", // Use the provided password or default
      phoneNumber: stakeholder.phoneNumber || "",
      client: currentUser.client,
      points: 0
    });
    
    return NextResponse.json(
      { 
        message: "Stakeholder converted to member successfully", 
        user: newUser 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error converting stakeholder to member:", error);
    return NextResponse.json(
      { message: "Failed to convert stakeholder to member", error: error.message },
      { status: 500 }
    );
  }
} 
// Example: src/app/api/orders/stakeholders/add/route.js
import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Stakeholders from "../../../../../models/stakeholders";
import { getSession } from "../../../../../lib/session";
import BackendUser from "../../../../../models/BackendUser";

export async function POST(req) {
  try {
    await connectMongoDB();
    const { email, type = "customer" } = await req.json();
    
    const session = await getSession();
    const currentUser = await BackendUser.findById(
      session.user ? session.user.id : ""
    );
    
    let stakeholder = await Stakeholders.findOne({ 
      email, 
      client: currentUser.client,
      // Optionally filter by type if you want exact matches only
    });
    
    if (!stakeholder) {
      // Create minimal stakeholder record
      stakeholder = await Stakeholders.create({
        email,
        name: { english: email.split('@')[0], chinese: "" },
        phoneNumber: "",
        address: { english: "", chinese: "" },
        client: currentUser.client,
        type: type
      });
    }
    
    return NextResponse.json(stakeholder);
  } catch (error) {
    console.error("Error handling stakeholder:", error);
    return NextResponse.json(
      { message: "Failed to process stakeholder", error },
      { status: 500 }
    );
  }
}
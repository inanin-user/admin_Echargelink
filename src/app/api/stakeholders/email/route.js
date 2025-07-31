import { connectMongoDB } from "../../../../lib/mongodb";
import Stakeholders from "../../../../models/stakeholders";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { types } = await request.json();

    console.log(types);
    
    await connectMongoDB();
    
    const stakeholders = await Stakeholders.find({ 
      type: { $in: types } 
    }).select('email');

    console.log(stakeholders);

    const emails = stakeholders.map(stakeholder => stakeholder.email);
    
    return NextResponse.json(emails);
  } catch (error) {
    console.error("Error fetching stakeholder emails:", error);
    return NextResponse.json({ error: "Failed to fetch emails" }, { status: 500 });
  }
}
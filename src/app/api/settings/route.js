import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Settings from "../../../models/settings";

export async function GET(req) {
  try {
    await connectMongoDB();
    
    // Find settings or create if not exists
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create({});
    }

    return NextResponse.json(settings);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const updatedSettings = await req.json();
    await connectMongoDB();
    
    // Find settings or create if not exists
    let settings = await Settings.findOne();
    
    if (!settings) {
      settings = await Settings.create(updatedSettings);
    } else {
      // Update existing settings
      settings = await Settings.findOneAndUpdate(
        {},
        { $set: updatedSettings },
        { new: true }
      );
    }

    return NextResponse.json(
      { message: "Settings updated successfully", settings },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "An error occurred while updating settings" },
      { status: 500 }
    );
  }
}
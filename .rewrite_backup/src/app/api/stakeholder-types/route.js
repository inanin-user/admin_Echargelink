import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import StakeholderType from "../../../models/stakeholderType";
import { getSession } from "../../../lib/session";

// Get all stakeholder types
export async function GET() {
  try {
    await connectMongoDB();

    const types = await StakeholderType.find({});
    console.log(types);

    return NextResponse.json({ types }, { status: 200 });
  } catch (error) {
    console.error("Error fetching stakeholder types:", error);
    return NextResponse.json(
      { message: "Failed to fetch stakeholder types", error },
      { status: 500 }
    );
  }
}

// Add a new stakeholder type
export async function POST(req) {
  try {
    await connectMongoDB();
    const { name } = await req.json();
    const session = await getSession();

    const newType = await StakeholderType.create({
      name,
    });

    return NextResponse.json(
      { message: "Stakeholder type created", type: newType },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating stakeholder type:", error);
    return NextResponse.json(
      { message: "Failed to create stakeholder type", error },
      { status: 500 }
    );
  }
}

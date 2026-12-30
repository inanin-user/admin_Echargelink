import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Prospects from "../../../../../models/prospects";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();

    const prospects = await Prospects.find({ client: currentUser.client });

    const emails = prospects.map((prospect) => prospect.email);

    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

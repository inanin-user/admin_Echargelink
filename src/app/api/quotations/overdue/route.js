import { connectMongoDB } from "../../../../lib/mongodb";
import Quotation from "../../../../models/quotations";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
export async function GET(req) {
  await connectMongoDB();
  const currentUser = await getCurrentUser();
  try {
    const quotations = await Quotation.find({
      client: currentUser.client,
      validDate: { $lt: new Date() },
    });

    return NextResponse.json({
      number: quotations.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch quotations" },
      { status: 500 }
    );
  }
}

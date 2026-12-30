import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import Quotation from "../../../../models/quotations";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const regex = new RegExp(query, "i");

    const searchConditions = {
      $and: [
        { client: currentUser.client },
        {
          $or: [
            { email: { $regex: regex } },
            { "name.english": { $regex: regex } },
            { "name.chinese": { $regex: regex } },
            { phoneNumber: { $regex: regex } },
            { "address.english": { $regex: regex } },
            { "address.chinese": { $regex: regex } },
            { title: { $regex: regex } },
            {
              $expr: {
                $regexMatch: {
                  input: { $toString: "$quotationNumber" },
                  regex: query,
                },
              },
            },
          ],
        },
      ],
    };

    const quotations = await Quotation.find(searchConditions);

    return NextResponse.json(
      { message: "Fetched quotations", quotations },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });

    return NextResponse.json(
      { message: "Failed to fetch quotations", error: error.message },
      { status: 500 }
    );
  }
}

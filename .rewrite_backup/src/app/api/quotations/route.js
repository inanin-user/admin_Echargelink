import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Quotations from "../../../models/quotations";
import { getCurrentUser } from "../../../lib/getCurrentUser";

export async function GET() {
  const currentUser = await getCurrentUser();

  try {
    await connectMongoDB();
    const quotations = await Quotations.find({
      client: currentUser.client,
    }).sort({ createdAt: -1 });

    return NextResponse.json(
      { message: "Fetched Quotations", quotations },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Quotations", error },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const data = await req.json();
    await connectMongoDB();

    const findQuotation = await Quotations.findById(data._id);

    if (!findQuotation) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 }
      );
    }

    if (findQuotation.status === "accepted") {
      return NextResponse.json(
        { error: "Cannot accept a quotation that has already been accepted" },
        { status: 400 }
      );
    }

    // Update the quotation in the database
    const updatedQuotation = await Quotations.findByIdAndUpdate(
      data._id,
      { $set: data },
      { new: true }
    );

    if (!updatedQuotation) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Quotation updated",
      quotation: updatedQuotation,
    });
  } catch (error) {
    console.error("Error updating quotation:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const data = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    // Fetch existing orders to determine the order number
    const highestQuotation = await Quotations.aggregate([
      { $match: { client: currentUser.client } },
      {
        $group: { _id: null, maxQuotationNumber: { $max: "$quotationNumber" } },
      },
    ]);

    const quotationNumber =
      (highestQuotation.length > 0
        ? highestQuotation[0].maxQuotationNumber
        : 10000) + 1;

    // Create a new order with the orderNumber included
    const newQuotation = await Quotations.create({
      ...data,
      quotationNumber,
      client: currentUser.client,
    });

    return NextResponse.json(
      {
        message: "Quotation created",
        id: newQuotation._id,
        quotationNumber: newQuotation.quotationNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating quotation:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

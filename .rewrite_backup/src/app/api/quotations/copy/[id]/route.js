import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Quotations from "../../../../../models/quotations";
import { NextResponse } from "next/server";
export async function POST(req, { params }) {
  const { id } = params;

  try {
    await connectMongoDB();
    const quotation = await Quotations.findById(id);
    const currentUser = await getCurrentUser();

    if (!quotation) {
      return NextResponse.json(
        { message: "Quotation not found" },
        { status: 404 }
      );
    }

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

    // Create a new quotation object without the _id field
    const quotationData = quotation.toObject();
    delete quotationData._id;

    // Create a new copy in the database
    const newQuotation = await Quotations.create({
      ...quotationData,
      title: quotationData.title + " Copy",
      quotationNumber,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json(
      { message: "Quotation duplicated", quotation: newQuotation },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Error duplicating quotation", error: err.message },
      { status: 500 }
    );
  }
}

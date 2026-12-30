import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import Invoice from "../../../models/invoice";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET() {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const invoices = await Invoice.find({
      client: currentUser.client,
      status: "paid",
    }).sort({
      createdAt: -1,
    });
    return NextResponse.json(invoices);
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}


export async function POST(req) {
  try {
    await connectMongoDB();
    const { id } = await req.json();

    const invoice = await Invoice.findById(id);

    if (!invoice) {
      return NextResponse.json(
        {
          error: "Invoice not found",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return NextResponse.json(
      {
        message: error.message,
      },
      { status: 500 }
    );
  }
}

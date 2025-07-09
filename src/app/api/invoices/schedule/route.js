import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
import Invoice from "../../../../models/invoice";

export async function POST(req) {
  const data = await req.json();

  try {
    delete data._id;
    delete data.createdAt

    // Create invoice
    const currentUser = await getCurrentUser();

    // Fetch existing orders to determine the order number
    const highestInvoice = await Invoice.aggregate([
      { $match: { client: currentUser.client } },
      {
        $group: { _id: null, maxInvoiceNumber: { $max: "$invoiceNumber" } },
      },
    ]);
    const invoiceNumber =
      (highestInvoice.length > 0
        ? parseInt(highestInvoice[0].maxInvoiceNumber)
        : 10000) + 1;

    const invoice = await Invoice.create({
      ...data,
      invoiceNumber,
      dueDate: data.scheduleDueDate,
    });
    return NextResponse.json(invoice, { status: 201 });
  } catch (err) {
    console.error("Error creating invoice:", err);
    return NextResponse.json(
      { error: "Failed to create invoice" },
      { status: 500 }
    );
  }
}

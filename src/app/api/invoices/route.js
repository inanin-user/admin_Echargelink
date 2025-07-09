import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "../../../lib/mongodb";
import Invoice from "../../../models/invoice";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const invoices = await Invoice.find({ client: currentUser.client }).sort({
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
    const body = await req.json();

    // Validate required fields
    if (
      !body.title ||
      !body.customerInfo ||
      !body.products ||
      !body.paymentType
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate payment type specific fields
    switch (body.paymentType) {
      case "balance":
        if (!body.dueDate) {
          return NextResponse.json(
            { error: "Due date is required for balance payment" },
            { status: 400 }
          );
        }
        break;

      case "deposit":
        if (
          !body.depositDetails ||
          !body.depositDetails.depositDueDate ||
          !body.depositDetails.balanceDueDate
        ) {
          return NextResponse.json(
            { error: "Deposit payment details are incomplete" },
            { status: 400 }
          );
        }
        break;

      case "installment":
        if (!body.installmentDetails || !body.installmentDetails.installments) {
          return NextResponse.json(
            { error: "Installment details are required" },
            { status: 400 }
          );
        }
        break;
    }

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

    // If it's an installment payment, modify the installment numbers
    if (
      body.paymentType === "installment" &&
      body.installmentDetails?.installments
    ) {
      const formattedInstallments = body.installmentDetails.installments.map(
        (installment, index) => ({
          ...installment,
          // Format: INV-10001-A, INV-10001-B, etc.
          installmentNumber: `INV-${invoiceNumber}-${String.fromCharCode(65 + index)}`,
        })
      );

      body.installmentDetails.installments = formattedInstallments;
    }

    const invoice = await Invoice.create({
      ...body,
      client: currentUser.client,
      invoiceNumber,
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return NextResponse.json(
      { error: "Failed to create invoice" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    await connectMongoDB();

    const result = await Invoice.deleteMany({ _id: { $in: ids } });
    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "No invoice found to delete" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        message: `${result.deletedCount} invoice(s) deleted successfully`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting invoices:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const data = await req.json();
    await connectMongoDB();

    const findInvoice = await Invoice.findById(data._id);

    if (!findInvoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      data._id,
      { $set: data },
      { new: true }
    );
    if (!updatedInvoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Invoice updated successfully",
      invoice: updatedInvoice,
    });
  } catch (error) {
    console.error("Error updating invoice:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

import { connectMongoDB } from "../../../../lib/mongodb";
import Invoice from "../../../../models/invoice";
import { NextResponse } from "next/server";
export async function PATCH(req) {
  const { status, id } = await req.json();
  await connectMongoDB();
  try {
    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    if (!status) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    invoice.status = status;
    await invoice.save();
    return NextResponse.json({
      message: "Invoice status updated successfully",
    });
  } catch (err) {
    console.error("Error updating invoice status:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

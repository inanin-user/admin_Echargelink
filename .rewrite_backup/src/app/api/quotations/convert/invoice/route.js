import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import Quotation from "../../../../../models/quotations";
import Invoice from "../../../../../models/invoice";
export async function POST(req) {
  try {
    const { id } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const quotation = await Quotation.findById(id);

    if (!quotation) {
      return NextResponse.json(
        { message: "Quotation not found" },
        { status: 404 }
      );
    }

    if (quotation.client !== currentUser.client) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (quotation.status === "accepted") {
      return NextResponse.json(
        {
          message: "Cannot convert a quotation that has already been accepted",
        },
        { status: 400 }
      );
    }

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

    const modifiedProducts = quotation.products.map((product) => {
      const copiedProduct = structuredClone(
        product.toObject ? product.toObject() : product
      );

      const quantity = product.warehouseQuantity.reduce(
        (acc, warehouse) => acc + warehouse.quantity,
        0
      );

      copiedProduct.quantity = quantity;
      return copiedProduct;
    });

    const invoice = await Invoice.create({
      invoiceNumber,
      client: currentUser.client,
      quotationNumber: quotation.quotationNumber,
      title: quotation.title,
      products: modifiedProducts,
      customerInfo: {
        email: quotation.email,
        name: quotation.name,

        address: quotation.address,
        phoneNumber: quotation.phoneNumber,
      },
      discount: quotation.discount,
      status: "draft",
      paymentType: "balance",
      total: quotation.total,
      dueDate: quotation.validDate,
      appendix: quotation.appendix,
      subtotal: quotation.total - quotation.tax - quotation.discount.value,
    });

    if (!invoice) {
      return NextResponse.json(
        { message: "Failed to convert quotation to invoice" },
        { status: 500 }
      );
    }

    quotation.status = "accepted";
    await quotation.save();

    return NextResponse.json({
      message: "Quotation converted to invoice successfully",
      invoice,
    });
  } catch (err) {
    console.error("Error converting quotation to invoice:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

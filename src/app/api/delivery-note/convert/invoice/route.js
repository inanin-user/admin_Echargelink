import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import DeliveryNote from "../../../../../models/deliveryNote";
import Invoice from "../../../../../models/invoice";
export async function POST(req) {
  try {
    const { id } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const deliveryNote = await DeliveryNote.findById(id);

    if (!deliveryNote) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    if (deliveryNote.client !== currentUser.client) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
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

    const modifiedProducts = deliveryNote.products.map((product) => {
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
      title: `Delivery Note #${deliveryNote.deliveryNumber}`,
      products: modifiedProducts,
      customerInfo: deliveryNote.customerInfo,
      discount: deliveryNote.discount,
      status: "draft",
      paymentType: "balance",
      total: deliveryNote.total,
      dueDate: Date(),
      appendix: deliveryNote.appendix,
      subtotal:
      deliveryNote.total + deliveryNote.tax - deliveryNote.discount.value + deliveryNote.delivery.rate,
    });

    if (!invoice) {
      return NextResponse.json(
        { message: "Failed to convert delivery note to invoice" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "delivery note converted to invoice successfully",
      invoice,
    });
  } catch (err) {
    console.error("Error converting delivery note to invoice:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

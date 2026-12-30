import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import Order from "../../../../../models/orders";
import Invoice from "../../../../../models/invoice";
export async function POST(req) {
  try {
    const { id } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const order = await Order.findById(id);

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    if (order.client !== currentUser.client) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (order.void) {
      return NextResponse.json({ message: "Order is void" }, { status: 404 });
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

    const modifiedProducts = order.products.map((product) => {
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
      title: `Order #${order.orderNumber}`,
      products: modifiedProducts,
      customerInfo: {
        email: order.email,
        name: order.name,

        address: order.address,
        phoneNumber: order.phoneNumber,
      },
      discount: order.discount,
      status: "draft",
      paymentType: "balance",
      total: order.total,
      dueDate: Date(),
      appendix: order.appendix,
      subtotal:
        order.total + order.tax - order.discount.value + order.delivery.rate,
    });

    if (!invoice) {
      return NextResponse.json(
        { message: "Failed to convert order to invoice" },
        { status: 500 }
      );
    }

    order.paid = true;
    order.fulfillment = true;
    await order.save();

    return NextResponse.json({
      message: "order converted to invoice successfully",
      invoice,
    });
  } catch (err) {
    console.error("Error converting order to invoice:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

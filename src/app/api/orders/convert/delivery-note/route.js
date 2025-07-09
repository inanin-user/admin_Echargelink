import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import Order from "../../../../../models/orders";
import DeliveryNote from "../../../../../models/deliveryNote";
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
    const highestDelivery = await DeliveryNote.aggregate([
      { $match: { client: currentUser.client } },
      {
        $group: { _id: null, maxDeliveryNumber: { $max: "$deliveryNumber" } },
      },
    ]);

    const deliveryNumber =
      (highestDelivery.length > 0
        ? parseInt(highestDelivery[0].maxDeliveryNumber)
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

    const deliveryNote = await DeliveryNote.create({
      deliveryNumber,
      client: currentUser.client,
      products: modifiedProducts,
      customerInfo: {
        email: order.email,
        name: order.name,
        address: order.address,
        phoneNumber: order.phoneNumber,
      },
      discount: order.discount,
      total: order.total,
      appendix: order.appendix,
    });

    if (!deliveryNote) {
      return NextResponse.json(
        { message: "Failed to convert order to delivery note" },
        { status: 500 }
      );
    }

    order.paid = true;
    order.fulfillment = true;
    await order.save();

    return NextResponse.json({
      message: "order converted to delivery note successfully",
      deliveryNote,
    });
  } catch (err) {
    console.error("Error converting order to delivery note:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

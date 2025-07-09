import { connectMongoDB } from "../../../../lib/mongodb";
import Orders from "../../../../models/orders";
import { NextResponse } from "next/server";
export async function POST(req) {
  try {
    const { id, fulfillmentStatusToBeChanged } = await req.json();
    
    await connectMongoDB();

    const order = await Orders.findById(id);

    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }
    order.fulfillment = fulfillmentStatusToBeChanged;
    await order.save();
    return NextResponse.json({ message: "Fulfillment status updated" });
  } catch (error) {
    console.error("Error updating fulfillment status:", error);
    return NextResponse.json(
      { message: "Error updating fulfillment status" },
      { status: 500 }
    );
  }
}

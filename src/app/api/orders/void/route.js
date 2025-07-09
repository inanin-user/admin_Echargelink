import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Order from "../../../../models/orders";
import Log from "../../../../models/Log";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

export async function POST(req) {
  const { orderId, voidRemark } = await req.json();
  await connectMongoDB();

  const currentUser = await getCurrentUser();

  const order = await Order.findById(orderId);
  if (!order) {
    return NextResponse.json({ message: "Order not found", status: 404 });
  }

  if (order.void) {
    return NextResponse.json({ message: "Order is void", status: 404 });
  }

  order.void = true;
  order.voidRemark = voidRemark;
  await order.save();

  await Log.create({
    title: `Order #${order.orderNumber} is void`,
    page: "Orders",
    username: currentUser.username,
    client: currentUser.client,
  });

  return NextResponse.json({
    message: "Order voided successfully",
    status: 200,
  });
}

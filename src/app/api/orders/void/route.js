import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
/** @typedef {import("@/mysql_types/orders").OrdersRow} OrdersRow */
/** @typedef {import("@/mysql_types/log").LogPayload} LogPayload */

export async function POST(req) {
  const { orderId, voidRemark } = await req.json();
  const currentUser = await getCurrentUser();

  const [{ order }] = await db.query(
    `SELECT * FROM orders WHERE id = ?`,
    [orderId]
  );

  if (!order) {
    return NextResponse.json({ message: "Order not found", status: 404 });
  }

  if (order.void) {
    return NextResponse.json({ message: "Order is void", status: 404 });
  }

  await db.query(
    `UPDATE orders SET void = ?, void_remark = ? WHERE id = ?`,
    [true, voidRemark, orderId]
  );

  await db.query(
    `INSERT INTO logs (username, page, title, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())`,
    [
      currentUser.username,
      "Orders",
      `Order #${order.orderNumber} is void`,
    ]
  );

  return NextResponse.json({
    message: "Order voided successfully",
    status: 200,
  });
}

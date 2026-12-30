import OrderDetailComponent from "@/components/orders/orderDetail/OrderDetailComponent";
import db from "@/lib/db";
import { redirect } from "next/navigation";
import React from "react";
import { objectIdHexRegex } from "@/lib/objectIdHexRegex";
import { toClient } from "@/lib/mongoCompat";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/** @typedef {import("@/mysql_types/orders").OrderRow} OrderRow */

interface Params {
  orderId: string;
}

const page = async ({ params }: { params: Params }) => {
  const { orderId } = params;

  // Validate ObjectId format
  if (!objectIdHexRegex.test(orderId)) {
    redirect("/orders");
    return null;
  }

  const [rows] = await db.query(
    "SELECT * FROM orders WHERE id = ? LIMIT 1",
    [orderId]
  );
  /** @type {OrderRow | undefined} */
  const order = rows[0];

  if (!order) {
    redirect("/orders");
    return null;
  }

  // Convert MySQL row to client-friendly shape
  const orderForClient = toClient(order);

  return <OrderDetailComponent order={orderForClient} useWarehouseInventory={false} />;
};

export default page;

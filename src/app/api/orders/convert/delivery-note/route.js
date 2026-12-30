import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/orders").Order} Order */
/** @typedef {import("@/mysql_types/deliveryNote").DeliveryNote} DeliveryNote */

export async function POST(req) {
  try {
    const { id } = await req.json();
    const currentUser = await getCurrentUser();

    // Fetch order
    const orderRows = await db.query(
      `SELECT * FROM orders WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!orderRows.length) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }
    const order = orderRows[0];

    if (order.client !== currentUser.client) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (order.void) {
      return NextResponse.json({ message: "Order is void" }, { status: 404 });
    }

    // Get highest delivery number for client
    const highestRows = await db.query(
      `SELECT MAX(delivery_number) AS maxDeliveryNumber FROM delivery_notes WHERE client = ?`,
      [currentUser.client]
    );
    const maxDeliveryNumber = highestRows[0].maxDeliveryNumber;
    const deliveryNumber = (maxDeliveryNumber || 10000) + 1;

    // Prepare products array with quantity
    const products = JSON.parse(order.products || "[]");
    const modifiedProducts = products.map((product) => {
      const warehouseQty = product.warehouseQuantity || [];
      const quantity = warehouseQty.reduce((acc, w) => acc + (w.quantity || 0), 0);
      return { ...product, quantity };
    });

    const customerInfo = {
      email: order.email,
      name: order.name,
      address: order.address,
      phoneNumber: order.phoneNumber,
    };

    // Insert delivery note
    const insertResult = await db.query(
      `INSERT INTO delivery_notes (delivery_number, client, products, customer_info, discount, total, appendix)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        deliveryNumber,
        currentUser.client,
        JSON.stringify(modifiedProducts),
        JSON.stringify(customerInfo),
        JSON.stringify(order.discount || {}),
        order.total,
        order.appendix || "",
      ]
    );
    const deliveryNoteId = insertResult.insertId;
    const deliveryRows = await db.query(`SELECT * FROM delivery_notes WHERE id = ?`, [deliveryNoteId]);
    if (!deliveryRows.length) {
      return NextResponse.json({ message: "Failed to convert order to delivery note" }, { status: 500 });
    }
    const deliveryNote = deliveryRows[0];

    // Update order paid and fulfillment
    await db.query(`UPDATE orders SET paid = 1, fulfillment = 1 WHERE id = ?`, [id]);

    return NextResponse.json({
      message: "order converted to delivery note successfully",
      deliveryNote,
    });
  } catch (err) {
    console.error("Error converting order to delivery note:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

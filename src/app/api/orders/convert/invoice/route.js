import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
/** @typedef {import("@/mysql_types/invoice").Invoice} Invoice */
/** @typedef {import("@/mysql_types/orders").Order} Order */
export async function POST(req) {
  try {
    const { id } = await req.json();
    const currentUser = await getCurrentUser();
    const orderRow = await db.query("SELECT * FROM orders WHERE id = ? AND client = ?", [id, currentUser.client]);
    if (!orderRow.length) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }
    const order = orderRow[0];
    if (order.client !== currentUser.client) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (order.void) {
      return NextResponse.json({ message: "Order is void" }, { status: 404 });
    }
    const highestInvoiceRow = await db.query("SELECT MAX(invoiceNumber) as maxInvoiceNumber FROM invoices WHERE client = ?", [currentUser.client]);
    const maxInvoiceNumber = highestInvoiceRow[0].maxInvoiceNumber ? parseInt(highestInvoiceRow[0].maxInvoiceNumber) : 10000;
    const invoiceNumber = maxInvoiceNumber + 1;
    const modifiedProducts = order.products.map((product) => {
      const quantity = product.warehouseQuantity.reduce((acc, warehouse) => acc + warehouse.quantity, 0);
      return { ...product, quantity };
    });
    const invoiceRow = await db.query(
      "INSERT INTO invoices (invoiceNumber, client, title, products, customerInfo, discount, status, paymentType, total, dueDate, appendix, subtotal) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
      [
        invoiceNumber,
        currentUser.client,
        `Order #${order.orderNumber}`,
        JSON.stringify(modifiedProducts),
        JSON.stringify({ email: order.email, name: order.name, address: order.address, phoneNumber: order.phoneNumber }),
        JSON.stringify(order.discount),
        "draft",
        "balance",
        order.total,
        new Date(),
        order.appendix,
        order.total + order.tax - order.discount.value + order.delivery.rate
      ]
    );
    const invoiceId = invoiceRow.insertId;
    await db.query("UPDATE orders SET paid = 1, fulfillment = 1 WHERE id = ?", [id]);
    return NextResponse.json({ message: "order converted to invoice successfully", invoice: { id: invoiceId } });
  } catch (err) {
    console.error("Error converting order to invoice:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

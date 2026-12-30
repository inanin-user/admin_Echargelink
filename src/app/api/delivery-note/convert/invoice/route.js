import { NextResponse } from "next/server";
import db from "@/lib/db";
import getCurrentUser from "../../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/invoice").InvoiceRow} InvoiceRow */
/** @typedef {import("@/mysql_types/deliveryNote").DeliveryNoteRow} DeliveryNoteRow */

export async function POST(req) {
  try {
    const { id } = await req.json();

    const currentUser = await getCurrentUser();

    const deliveryNoteRows = await db.query(
      `SELECT id AS _id, delivery_number, products, tax, delivery, discount, total, customer_info, appendix FROM delivery_notes WHERE id = ?`,
      [id]
    );
    const deliveryNote = deliveryNoteRows[0];

    if (!deliveryNote) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    const highestInvoiceRows = await db.query(
      `SELECT MAX(invoice_number) AS max_invoice_number FROM invoices`,
      []
    );
    const maxInvoiceNumber = highestInvoiceRows[0].max_invoice_number;
    const invoiceNumber = (maxInvoiceNumber ? parseInt(maxInvoiceNumber, 10) : 9999) + 1;

    const modifiedProducts = JSON.parse(deliveryNote.products).map((product) => {
      const quantity = product.warehouseQuantity.reduce(
        (acc, warehouse) => acc + warehouse.quantity,
        0
      );
      return { ...product, quantity };
    });

    const [insertResult] = await db.query(
      `INSERT INTO invoices (invoice_number, client, title, products, customer_info, discount, status, payment_type, total, due_date, appendix, subtotal)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        currentUser.client,
        `Delivery Note #${deliveryNote.delivery_number}`,
        JSON.stringify(modifiedProducts),
        JSON.stringify(deliveryNote.customer_info),
        JSON.stringify(deliveryNote.discount),
        "draft",
        "balance",
        deliveryNote.total,
        new Date(),
        deliveryNote.appendix,
        deliveryNote.total + deliveryNote.tax - deliveryNote.discount.value + deliveryNote.delivery.rate
      ]
    );

    if (!insertResult || !insertResult.insertId) {
      return NextResponse.json(
        { message: "Failed to convert delivery note to invoice" },
        { status: 500 }
      );
    }

    const invoice = {
      _id: insertResult.insertId,
      invoiceNumber,
      client: currentUser.client,
      title: `Delivery Note #${deliveryNote.delivery_number}`,
      products: modifiedProducts,
      customerInfo: deliveryNote.customer_info,
      discount: deliveryNote.discount,
      status: "draft",
      paymentType: "balance",
      total: deliveryNote.total,
      dueDate: new Date(),
      appendix: deliveryNote.appendix,
      subtotal: deliveryNote.total + deliveryNote.tax - deliveryNote.discount.value + deliveryNote.delivery.rate
    };

    return NextResponse.json({
      message: "delivery note converted to invoice successfully",
      invoice
    });
  } catch (err) {
    console.error("Error converting delivery note to invoice:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/quotations").QuotationsRow} QuotationRow */
/** @typedef {import("@/mysql_types/invoice").InvoiceRow} InvoiceRow */

export async function POST(req) {
  try {
    const { id } = await req.json();
    const currentUser = await getCurrentUser();

    // Fetch quotation
    const [quotation] = await db.query(
      `SELECT
        id AS _id,
        name,
        quotationNumber,
        email,
        products,
        tax,
        discount,
        total,
        title,
        terms,
        notes,
        appendix,
        status,
        phoneNumber,
        address,
        client,
        validDate
      FROM quotations
      WHERE id = ? AND client = ?`,
      [id, currentUser.client]
    );

    if (!quotation) {
      return NextResponse.json({ message: "Quotation not found" }, { status: 404 });
    }

    if (quotation.client !== currentUser.client) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (quotation.status === "accepted") {
      return NextResponse.json(
        {
          message: "Cannot convert a quotation that has already been accepted",
        },
        { status: 400 }
      );
    }

    // Determine next invoice number
    const [maxResult] = await db.query(
      `SELECT MAX(CAST(invoiceNumber AS UNSIGNED)) AS maxInvoiceNumber
        FROM invoices
        WHERE client = ?`,
      [currentUser.client]
    );
    const invoiceNumber = (maxResult.maxInvoiceNumber || 9999) + 1;

    // Prepare products
    const products = JSON.parse(quotation.products || "[]");
    const modifiedProducts = products.map((product) => {
      const quantity = (product.warehouseQuantity || []).reduce(
        (acc, warehouse) => acc + (warehouse.quantity || 0),
        0
      );
      return { ...product, quantity };
    });

    const subtotal = quotation.total - quotation.tax - (quotation.discount?.value || 0);

    // Insert invoice
    const [insertResult] = await db.query(
      `INSERT INTO invoices (
        quotationNumber,
        invoiceNumber,
        client,
        title,
        products,
        customerInfo,
        discount,
        status,
        paymentType,
        total,
        dueDate,
        appendix,
        subtotal
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )`,
      [
        quotation.quotationNumber,
        invoiceNumber,
        currentUser.client,
        quotation.title,
        JSON.stringify(modifiedProducts),
        JSON.stringify({
          email: quotation.email,
          name: quotation.name,
          address: quotation.address,
          phoneNumber: quotation.phoneNumber,
        }),
        JSON.stringify(quotation.discount),
        "draft",
        "balance",
        quotation.total,
        quotation.validDate,
        quotation.appendix,
        subtotal,
      ]
    );

    if (!insertResult) {
      return NextResponse.json(
        { message: "Failed to convert quotation to invoice" },
        { status: 500 }
      );
    }

    // Update quotation status
    await db.query(`UPDATE quotations SET status = ? WHERE id = ?`, ["accepted", id]);

    const invoice = { _id: insertResult.insertId };

    return NextResponse.json({
      message: "Quotation converted to invoice successfully",
      invoice,
    });
  } catch (err) {
    console.error("Error converting quotation to invoice:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

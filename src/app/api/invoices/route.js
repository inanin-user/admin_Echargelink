import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/invoice").InvoiceRow} InvoiceRow */
/** @typedef {import("@/mysql_types/invoice").InvoicePayload} InvoicePayload */

function parseJsonField(val, fallback) {
  if (val == null) return fallback;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}

function normalizeCustomerInfo(raw) {
  const parsed = parseJsonField(raw, null);
  if (!parsed || typeof parsed !== "object") return null;

  const rawName = parsed.name;
  const name =
    rawName && typeof rawName === "object"
      ? {
          english: String(rawName.english ?? ""),
          chinese: String(rawName.chinese ?? ""),
        }
      : { english: String(rawName ?? ""), chinese: "" };

  const rawAddress = parsed.address;
  const address =
    rawAddress && typeof rawAddress === "object"
      ? {
          english: String(rawAddress.english ?? ""),
          chinese: String(rawAddress.chinese ?? ""),
        }
      : { english: String(rawAddress ?? ""), chinese: "" };

  return {
    ...parsed,
    email: String(parsed.email ?? ""),
    name,
    phoneNumber: String(parsed.phoneNumber ?? ""),
    address,
    client: String(parsed.client ?? ""),
    additionalContact: Array.isArray(parsed.additionalContact)
      ? parsed.additionalContact
      : [],
    customerImage: parsed.customerImage ? String(parsed.customerImage) : "",
  };
}

export function mapInvoiceRow(row) {
  return {
    id: String(row.id ?? row._id ?? ""),
    quotationNumber: row.quotation_number ?? row.quotationNumber ?? "",
    invoiceNumber: String(row.invoice_number ?? row.invoiceNumber ?? ""),
    client: String(row.client ?? ""),
    title: String(row.title ?? ""),
    customerInfo: normalizeCustomerInfo(row.customer_info ?? row.customerInfo),
    products: parseJsonField(row.products, []),
    subtotal: Number(row.subtotal ?? 0),
    total: Number(row.total ?? 0),
    paymentType: String(row.payment_type ?? row.paymentType ?? ""),
    status: String(row.status ?? "draft"),
    discount: parseJsonField(row.discount, null),
    appendix: row.appendix ?? "",
    dueDate: row.due_date ?? row.dueDate ?? null,
    depositDetails: parseJsonField(row.deposit_details ?? row.depositDetails, null),
    installmentDetails: parseJsonField(
      row.installment_details ?? row.installmentDetails,
      null
    ),
    createdAt: row.created_at ?? row.createdAt ?? null,
  };
}


export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!currentUser.client) {
      return NextResponse.json(
        { error: "User has no client assigned" },
        { status: 400 }
      );
    }

    const [rawRows] = await db.query(
      `SELECT *
       FROM invoices
       WHERE client = ?
       ORDER BY created_at DESC`,
      [currentUser.client]
    );

    const rows = /** @type {Record<string, any>[]} */ (rawRows);
    const invoices = rows.map(mapInvoiceRow);

    return NextResponse.json(invoices, { status: 200 });
  } catch (err) {
    console.error("Failed to fetch invoices:", err);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    // Validate required fields
    if (
      !body.title ||
      !body.customerInfo ||
      !body.products ||
      !body.paymentType
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate payment type specific fields
    switch (body.paymentType) {
      case "balance":
        if (!body.dueDate) {
          return NextResponse.json(
            { error: "Due date is required for balance payment" },
            { status: 400 }
          );
        }
        break;
      case "deposit":
        if (
          !body.depositDetails ||
          !body.depositDetails.depositDueDate ||
          !body.depositDetails.balanceDueDate
        ) {
          return NextResponse.json(
            { error: "Deposit payment details are incomplete" },
            { status: 400 }
          );
        }
        break;
      case "installment":
        if (!body.installmentDetails || !body.installmentDetails.installments) {
          return NextResponse.json(
            { error: "Installment details are required" },
            { status: 400 }
          );
        }
        break;
    }

    const currentUser = await getCurrentUser();

    const result = await db.query(
      `SELECT MAX(invoice_number) AS maxNumber FROM invoices WHERE client = ?`,
      [currentUser.client]
    );
    const highestNumber = result[0]?.maxNumber ? parseInt(result[0].maxNumber, 10) : 10000;
    const invoiceNumber = highestNumber + 1;

    if (body.paymentType === "installment" && body.installmentDetails?.installments) {
      const formatted = body.installmentDetails.installments.map((inst, idx) => ({
        ...inst,
        installmentNumber: `INV-${invoiceNumber}-${String.fromCharCode(65 + idx)}`
      }));
      body.installmentDetails.installments = formatted;
    }

    const insertResult = await db.execute(
      `INSERT INTO invoices (quotation_number, invoice_number, client, title, customer_info, products, subtotal, total, payment_type, status, discount, appendix, due_date, deposit_details, installment_details, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        body.quotationNumber,
        invoiceNumber.toString(),
        currentUser.client,
        body.title,
        JSON.stringify(body.customerInfo),
        JSON.stringify(body.products),
        body.subtotal,
        body.total,
        body.paymentType,
        body.status || "draft",
        JSON.stringify(body.discount),
        body.appendix || null,
        body.dueDate || null,
        body.depositDetails ? JSON.stringify(body.depositDetails) : null,
        body.installmentDetails ? JSON.stringify(body.installmentDetails) : null
      ]
    );
    const newId = insertResult.insertId;
    const invoice = await db.query(`SELECT * FROM invoices WHERE id = ?`, [newId]);
    return NextResponse.json(invoice[0], { status: 201 });
  } catch (error) {
    console.error("Error creating invoice:", error);
    return NextResponse.json(
      { error: "Failed to create invoice" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    const placeholders = ids.map(() => "?").join(",");
    const result = await db.execute(`DELETE FROM invoices WHERE id IN (${placeholders})`, ids);
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "No invoice found to delete" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: `${result.affectedRows} invoice(s) deleted successfully` },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting invoices:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const data = await req.json();
    const fields = [];
    const values = [];
    if (data.title !== undefined) {
      fields.push("title = ?");
      values.push(data.title);
    }
    if (data.customerInfo !== undefined) {
      fields.push("customer_info = ?");
      values.push(JSON.stringify(data.customerInfo));
    }
    if (data.products !== undefined) {
      fields.push("products = ?");
      values.push(JSON.stringify(data.products));
    }
    if (data.subtotal !== undefined) fields.push("subtotal = ?");
    if (data.total !== undefined) fields.push("total = ?");
    if (data.paymentType !== undefined) {
      fields.push("payment_type = ?");
      values.push(data.paymentType);
    }
    if (data.status !== undefined) {
      fields.push("status = ?");
      values.push(data.status);
    }
    if (data.discount !== undefined) {
      fields.push("discount = ?");
      values.push(JSON.stringify(data.discount));
    }
    if (data.appendix !== undefined) fields.push("appendix = ?");
    if (data.dueDate !== undefined) fields.push("due_date = ?");
    if (data.depositDetails !== undefined) {
      fields.push("deposit_details = ?");
      values.push(JSON.stringify(data.depositDetails));
    }
    if (data.installmentDetails !== undefined) {
      fields.push("installment_details = ?");
      values.push(JSON.stringify(data.installmentDetails));
    }
    if (!fields.length) return NextResponse.json({ error: "No updatable fields" }, { status: 400 });
    values.push(data._id);
    const result = await db.execute(`UPDATE invoices SET ${fields.join(", ")}, updated_at = NOW() WHERE id = ?`, values);
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    const updated = await db.query(`SELECT * FROM invoices WHERE id = ?`, [data._id]);
    return NextResponse.json({ message: "Invoice updated successfully", invoice: updated[0] });
  } catch (error) {
    console.error("Error updating invoice:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

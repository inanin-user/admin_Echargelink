import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/quotations").QuotationsRow} QuotationsRow */

export async function GET() {
  // __KEEP_1__
  const currentUser = await getCurrentUser();
  try {
    const [quotations] = await db.query(
      `SELECT * FROM quotations WHERE client = ? ORDER BY created_at DESC`,
      [currentUser.client]
    );
    return NextResponse.json(
      { message: "Fetched Quotations", quotations },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Quotations", error },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const data = await req.json();
    const [findQuotation] = await db.query(
      `SELECT * FROM quotations WHERE id = ?`,
      [data._id]
    );
    if (!findQuotation) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 }
      );
    }
    if (findQuotation.status === "accepted") {
      return NextResponse.json(
        {
          error: "Cannot accept a quotation that has already been accepted",
        },
        { status: 400 }
      );
    }
    const [updatedRows] = await db.query(
      `UPDATE quotations SET name = ?, quotation_number = ?, email = ?, products = ?, tax = ?, discount = ?, total = ?, title = ?, terms = ?, notes = ?, appendix = ?, status = ?, phone_number = ?, address = ?, client = ?, valid_date = ?, additional_contact = ? WHERE id = ? RETURNING *`,
      [
        data.name,
        data.quotationNumber,
        data.email,
        JSON.stringify(data.products),
        data.tax,
        JSON.stringify(data.discount),
        data.total,
        data.title,
        data.terms,
        data.notes,
        data.appendix,
        data.status,
        data.phoneNumber,
        JSON.stringify(data.address),
        data.client,
        data.validDate,
        JSON.stringify(data.additionalContact),
        data._id,
      ]
    );
    const updatedQuotation = updatedRows[0];
    if (!updatedQuotation) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      message: "Quotation updated",
      quotation: updatedQuotation,
    });
  } catch (error) {
    console.error("Error updating quotation:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const data = await req.json();
    const currentUser = await getCurrentUser();
    const [highest] = await db.query(
      `SELECT MAX(quotation_number) AS maxQuotationNumber FROM quotations WHERE client = ?`,
      [currentUser.client]
    );
    const max = highest[0]?.maxQuotationNumber || 10000;
    const quotationNumber = max + 1;
    const [result] = await db.query(
      `INSERT INTO quotations (name, quotation_number, email, products, tax, discount, total, title, terms, notes, appendix, status, phone_number, address, client, valid_date, additional_contact, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP)`,
      [
        data.name,
        quotationNumber,
        data.email,
        JSON.stringify(data.products),
        data.tax,
        JSON.stringify(data.discount),
        data.total,
        data.title,
        data.terms,
        data.notes,
        data.appendix,
        data.status,
        data.phoneNumber,
        JSON.stringify(data.address),
        currentUser.client,
        data.validDate,
        JSON.stringify(data.additionalContact),
      ]
    );
    const newQuotationId = result.insertId;
    return NextResponse.json(
      {
        message: "Quotation created",
        id: newQuotationId,
        quotationNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating quotation:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

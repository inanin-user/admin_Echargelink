import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { NextResponse } from "next/server";

/**
 * @typedef {import("@/mysql_types/quotations").QuotationsRow} QuotationsRow
 */

export async function POST(req, { params }) {
  const { id } = params;

  try {
    const quotationResult = await db.execute(
      `SELECT *, id AS _id FROM quotations WHERE id = ?`,
      [id]
    );
    const quotation = quotationResult[0];
    const currentUser = await getCurrentUser();

    if (!quotation) {
      return NextResponse.json(
        { message: "Quotation not found" },
        { status: 404 }
      );
    }

    const highestQuotationResult = await db.execute(
      `SELECT MAX(quotation_number) AS maxQuotationNumber FROM quotations WHERE client = ?`,
      [currentUser.client]
    );
    const highestQuotation = highestQuotationResult[0];
    const quotationNumber =
      (highestQuotation && highestQuotation.maxQuotationNumber
        ? highestQuotation.maxQuotationNumber
        : 10000) + 1;

    const { _id, ...quotationData } = quotation;

    const newQuotationResult = await db.execute(
      `INSERT INTO quotations (
        name, quotation_number, email, products, tax, discount, total,
        title, terms, notes, appendix, status, phone_number, address,
        client, valid_date, additional_contact, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW()
      )`,
      [
        quotationData.name,
        quotationNumber,
        quotationData.email,
        JSON.stringify(quotationData.products),
        quotationData.tax,
        JSON.stringify(quotationData.discount),
        quotationData.total,
        quotationData.title + " Copy",
        quotationData.terms,
        quotationData.notes,
        quotationData.appendix,
        quotationData.status,
        quotationData.phoneNumber,
        JSON.stringify(quotationData.address),
        quotationData.client,
        quotationData.validDate,
        JSON.stringify(quotationData.additionalContact)
      ]
    );

    const newQuotationId = newQuotationResult.insertId;
    const newQuotation = await db.execute(
      `SELECT *, id AS _id FROM quotations WHERE id = ?`,
      [newQuotationId]
    );

    return NextResponse.json(
      { message: "Quotation duplicated", quotation: newQuotation[0] },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Error duplicating quotation", error: err.message },
      { status: 500 }
    );
  }
}

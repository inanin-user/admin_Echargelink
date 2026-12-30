import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/stockTransfer").StockTransferRow} StockTransferRow */

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    const sql = `SELECT id AS _id, username, title, sku, productId, variant, client, transferFrom, transferTo, confirmed, manageVariants, created_at, updated_at FROM stocktransfer WHERE client = ? ORDER BY created_at DESC`; //__KEEP_1__
    const stockTransfer = await db.query(sql, [currentUser.client]);
    return NextResponse.json(
      { message: "Fetched stock transfer", stockTransfer },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const { id, transferFrom, transferTo } = await req.json();
    const sql = `UPDATE stocktransfer SET transferFrom = ?, transferTo = ? WHERE id = ? RETURNING id AS _id, username, title, sku, productId, variant, client, transferFrom, transferTo, confirmed, manageVariants, created_at, updated_at`; //__KEEP_2__
    const [stockTransfer] = await db.query(sql, [JSON.stringify(transferFrom), JSON.stringify(transferTo), id]);

    if (!stockTransfer) {
      return NextResponse.json(
        { message: "Stock transfer not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: "Stock transfer updated", stockTransfer },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error updating stock transfer:", err);
    return NextResponse.json(
      { message: "Failed to update stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    const { transferFrom, transferTo, item: product } = await req.json();
    const sql = `INSERT INTO stocktransfer (username, client, title, sku, productId, variant, transferFrom, transferTo, confirmed, manageVariants, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW()) RETURNING id AS _id, username, title, sku, productId, variant, client, transferFrom, transferTo, confirmed, manageVariants, created_at, updated_at`;
    const variant = product.manageVariants && product.options && product.options.length > 0
      ? product.options.map((option) => option.optionValue).join(", ")
      : "";
    const [newStockTransfer] = await db.query(sql, [
      currentUser.username,
      currentUser.client,
      product.title,
      product.sku,
      product.id,
      variant,
      JSON.stringify(transferFrom),
      JSON.stringify(transferTo),
      false,
      product.manageVariants,
    ]);

    return NextResponse.json(
      { message: "Created stock transfer", stockTransfer: newStockTransfer },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to create stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { id } = await req.json();
    const sql = `DELETE FROM stocktransfer WHERE id = ?`; //__KEEP_3__
    await db.query(sql, [id]);

    return NextResponse.json(
      { message: "Deleted stock transfer" },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to delete stock transfer", error: err.message },
      { status: 500 }
    );
  }
}

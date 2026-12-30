import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/products").Product} Product */

export async function POST(request) {
  try {
    const { id, manageVariants } = await request.json();

    if (manageVariants) {
      // Query product that has the specified variant id
      const query = `SELECT p.*, JSON_EXTRACT(p.data, '$.productVariants') AS productVariants
        FROM products p
        JOIN product_variants pv ON pv.product_id = p.id
        WHERE pv.variant_id = ?`;
      const [rows] = await db.execute(query, [id]);
      if (!rows || rows.length === 0) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }
      const product = rows[0];
      return NextResponse.json(product);
    } else {
      const query = `SELECT p.*, JSON_EXTRACT(p.data, '$.productVariants') AS productVariants
        FROM products p
        WHERE p.id = ?`;
      const [rows] = await db.execute(query, [id]);
      if (!rows || rows.length === 0) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }
      const product = rows[0];
      return NextResponse.json(product);
    }
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

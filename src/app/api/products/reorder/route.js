import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/product.js").Product} Product */
/** @typedef {import("@/mysql_types/log.js").Log} Log */
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function PATCH(req) {
  try {
    const { orderedIds } = await req.json();
    const currentUser = await getCurrentUser();

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return NextResponse.json(
        { message: "orderedIds must be a non-empty array" },
        { status: 400 }
      );
    }

    const uniqueIds = [...new Set(orderedIds.map((id) => String(id)))];
    if (uniqueIds.length !== orderedIds.length) {
      return NextResponse.json(
        { message: "orderedIds must not contain duplicates" },
        { status: 400 }
      );
    }

    // Validate that all ids are numeric
    for (const id of uniqueIds) {
      if (!/^[0-9]+$/.test(id)) {
        return NextResponse.json(
          { message: `Invalid product id: ${id}` },
          { status: 400 }
        );
      }
    }

    // Verify products exist
    const placeholders = uniqueIds.map(() => "?").join(", ");
    const [products] = await db.query(
      `SELECT id FROM products WHERE id IN (${placeholders}) AND client = ?`,
      [...uniqueIds, "Alalba"]
    );
    if (products.length !== uniqueIds.length) {
      return NextResponse.json(
        { message: "One or more products were not found" },
        { status: 404 }
      );
    }

    // Build CASE expression for bulk update
    const caseStatements = uniqueIds
      .map((id, idx) => `WHEN id = ? THEN ?`)
      .join(" ");
    const caseParams = [];
    uniqueIds.forEach((id, idx) => {
      caseParams.push(id, idx + 1);
    });
    const updateParams = ["Alalba", ...caseParams];
    const updateSql = `UPDATE products SET sortOrder = CASE ${caseStatements} END WHERE client = ? AND id IN (${placeholders})`;
    await db.query(updateSql, updateParams);

    // Log the action
    await db.query(
      `INSERT INTO logs (title, page, username, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())`,
      [
        `Product list order updated (${uniqueIds.length} products)`,
        "Product",
        currentUser.username,
      ]
    );

    return NextResponse.json({
      message: "Product order updated",
    });
  } catch (error) {
    console.error("Error reordering products:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

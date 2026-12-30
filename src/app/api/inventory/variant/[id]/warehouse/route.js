import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/products").ProductVariantRow} ProductVariantRow */

export async function PATCH(req, { params }) {
  try {
    const { id } = params; // The ID of the variant to update
    const updateData = await req.json(); // Expecting { warehouseInventory: [...] }

    if (!updateData?.warehouseInventory) {
      return NextResponse.json(
        { message: "No valid fields to update" },
        { status: 400 }
      );
    }

    const [result] = await db.execute(
      `UPDATE product_variants SET warehouse_inventory = ? WHERE id = ?`,
      [JSON.stringify(updateData.warehouseInventory), id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: "Variant not found or no change made" },
        { status: 404 }
      );
    }

    console.log(updateData);

    return NextResponse.json({
      message: "Product variant updated successfully",
      product: updateData,
    });
  } catch (err) {
    console.error("Error updating product variant:", err);
    return NextResponse.json(
      { message: err.message, stack: err.stack },
      { status: 500 }
    );
  }
}

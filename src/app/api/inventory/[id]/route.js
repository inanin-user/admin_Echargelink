import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
/** @typedef {import("@/mysql_types/products").ProductRow} ProductRow */
/** @typedef {import("@/mysql_types/inventoryInOut").InventoryInOutRow} InventoryInOutRow */

export async function PATCH(req, { params }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = params;
    const updateData = await req.json();

    const [currentProductRows] = await db.query(
      `SELECT inventory AS _inventory, title AS _title, inStock AS _inStock FROM products WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!currentProductRows || !currentProductRows.length) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    const currentProduct = currentProductRows[0];
    const oldInventory = currentProduct._inventory ?? 0;
    let newInventory = oldInventory;

    const updateOperation = {};

    if (typeof updateData.inventory === "number") {
      updateOperation.inventory = updateData.inventory;
      newInventory = updateData.inventory;

      const type = newInventory > oldInventory ? "IN" : "OUT";
      const quantityDiff = newInventory - oldInventory;
      await db.execute(
        `INSERT INTO inventory_in_out (productId, productName, quantity, oldQuantity, newQuantity, date, type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          currentProduct._title || "Unknown Product",
          quantityDiff,
          oldInventory,
          newInventory,
          new Date(),
          type,
          updateData.description ||
            `Inventory ${type.toLowerCase()} by ${currentUser.username}`,
        ]
      );
    }

    if (typeof updateData.inStock === "boolean") {
      updateOperation.inStock = updateData.inStock;
    }

    if (!Object.keys(updateOperation).length) {
      return NextResponse.json(
        { message: "No valid fields to update" },
        { status: 400 }
      );
    }

    const setClauses = [];
    const values = [];
    for (const [key, val] of Object.entries(updateOperation)) {
      setClauses.push(`${key} = ?`);
      values.push(val);
    }
    values.push(id);
    const [updateResult] = await db.query(
      `UPDATE products SET ${setClauses.join(", ")} WHERE id = ?`,
      values
    );
    if (updateResult.affectedRows === 0) {
      return NextResponse.json(
        { message: "Product not found or no change made" },
        { status: 404 }
      );
    }

    const [productRows] = await db.query(`SELECT * FROM products WHERE id = ?`, [id]);
    const product = productRows[0];

    return NextResponse.json({
      message: "Product updated successfully",
      product,
    });
  } catch (err) {
    console.error("Error updating product variant:", err);
    return NextResponse.json(
      { message: err.message, stack: err.stack },
      { status: 500 }
    );
  }
}

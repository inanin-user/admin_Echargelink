import { NextResponse } from "next/server";
import db from "@/lib/db";
/** @typedef {import("@/mysql_types/products.js").Product} Product */
/** @typedef {import("@/mysql_types/users.js").User} User */
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import { assignStoreDisplayOrder, normalizeStoreDisplayOrder } from "../../../../../lib/storeDisplayOrder";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const { storeDisplayOrder } = await request.json();

    await getCurrentUser();

    const [productRows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
    const product = productRows[0];
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const order = normalizeStoreDisplayOrder(storeDisplayOrder);
    const updateValues = [];
    const updateSet = [];
    if (order !== null) {
      updateSet.push('store_display_order = ?');
      updateValues.push(order);
      updateSet.push('show_in_store = 1');
    }
    if (updateSet.length) {
      updateValues.push(id);
      await db.execute(`UPDATE products SET ${updateSet.join(', ')} WHERE id = ?`, updateValues);
    }

    if (order) {
      await assignStoreDisplayOrder(product.client || "Alalba", id, order);
    }

    const [updatedRows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
    const updatedProduct = updatedRows[0];

    return NextResponse.json({
      message: "Homepage order updated",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating homepage order:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

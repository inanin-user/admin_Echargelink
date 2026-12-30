import db from "@/lib/db";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
import Log from "../../../../../models/Log";

/** @typedef {import("@/mysql_types/product.js").Product} Product */

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updateData = await request.json();
    const currentUser = await getCurrentUser();

    if (updateData.showInStore === false) {
      updateData.storeDisplayOrder = null;
    }

    const [updatedProductRows] = await db.query(
      `UPDATE products SET show_in_store = ?, store_display_order = ?, sort_order = ?, images = ?, title = ?, chinese_title = ?, chinese_description = ?, description = ?, additional_info = ?, price = ?, on_sale = ?, on_sale_price = ?, cost_of_good = ?, product_options = ?, product_variants = ?, manage_variants = ?, variant_track_inventory = ?, in_stock = ?, inventory = ?, track_inventory = ?, sku = ?, warehouse_inventory = ?, purchased_quantity = ?, client = ?, serial_keys = ?, requires_serial_keys = ? WHERE id = ? RETURNING *`,
      [
        updateData.showInStore,
        updateData.storeDisplayOrder,
        updateData.sortOrder,
        JSON.stringify(updateData.images),
        updateData.title,
        updateData.chineseTitle,
        updateData.chineseDescription,
        updateData.description,
        JSON.stringify(updateData.additionalInfo),
        updateData.price,
        updateData.onSale,
        updateData.onSalePrice,
        updateData.costOfGood,
        JSON.stringify(updateData.productOptions),
        JSON.stringify(updateData.productVariants),
        updateData.manageVariants,
        updateData.variantTrackInventory,
        updateData.inStock,
        updateData.inventory,
        updateData.trackInventory,
        updateData.sku,
        JSON.stringify(updateData.warehouseInventory),
        updateData.purchasedQuantity,
        updateData.client,
        JSON.stringify(updateData.serialKeys),
        updateData.requiresSerialKeys,
        id
      ]
    );
    const updatedProduct = updatedProductRows[0];

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await db.query(
      `INSERT INTO logs (title, page, username, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())`,
      [
        `Product "${updatedProduct.title}" visibility is ${updatedProduct.show_in_store ? "enabled" : "disabled"}`,
        "Product",
        currentUser.username
      ]
    );
    return NextResponse.json({
      message: "Product visibility updated successfully",
      product: updatedProduct
    });
  } catch (err) {
    console.error("Error updating product visibility:", err);
    return NextResponse.json(
      { message: err.message, stack: err.stack },
      { status: 500 }
    );
  }
}

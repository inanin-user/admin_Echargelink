import { NextResponse } from "next/server";
import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/products").ProductRow} ProductRow
 */

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updateData = await request.json();

    if (updateData.images) {
      const updatedImages = await Promise.all(
        updateData.images.map(async (imageName) => {
          if (imageName.startsWith("temp_")) {
            const response = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/api/products/images`,
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  tempFileName: imageName,
                  newFileName: imageName.replace("temp_", ""),
                  productId: id,
                }),
              }
            );
            if (response.ok) {
              const { finalImageUrl } = await response.json();
              return finalImageUrl;
            } else {
              throw new Error("Failed to finalize image");
            }
          }
          return imageName;
        })
      );
      updateData.images = updatedImages;
    }

    const keys = Object.keys(updateData);
    if (keys.length === 0) {
      const [updatedProduct] = await db.pool.query(
        "SELECT id AS _id, showInStore, storeDisplayOrder, sortOrder, images, title, chineseTitle, chineseDescription, description, additionalInfo, price, onSale, onSalePrice, costOfGood, productOptions, productVariants, manageVariants, variantTrackInventory, inStock, inventory, trackInventory, sku, warehouseInventory, purchasedQuantity, client, serialKeys, requiresSerialKeys, created_at, updated_at FROM products WHERE id = ?",
        [id]
      );
      if (!updatedProduct) {
        return NextResponse.json({ error: "Product not found" }, { status: 404 });
      }
      return NextResponse.json({ message: "Product updated successfully", product: updatedProduct });
    }

    const setClauses = keys.map((k, i) => {
      if (k === "images") {
        return `images = JSON_ARRAY(${updateData.images.map((_, idx) => `?`).join(", ")})`;
      }
      return `${k} = ?`;
    });
    const values = [];
    keys.forEach((k) => {
      if (k === "images") {
        values.push(...updateData.images);
      } else {
        values.push(updateData[k]);
      }
    });
    const [updateResult] = await db.pool.query(
      `UPDATE products SET ${setClauses.join(", ")} WHERE id = ?`,
      [...values, id]
    );

    const [updatedProduct] = await db.pool.query(
      "SELECT id AS _id, showInStore, storeDisplayOrder, sortOrder, images, title, chineseTitle, chineseDescription, description, additionalInfo, price, onSale, onSalePrice, costOfGood, productOptions, productVariants, manageVariants, variantTrackInventory, inStock, inventory, trackInventory, sku, warehouseInventory, purchasedQuantity, client, serialKeys, requiresSerialKeys, created_at, updated_at FROM products WHERE id = ?",
      [id]
    );

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Product updated successfully", product: updatedProduct });
  } catch (err) {
    console.error("Error updating product:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

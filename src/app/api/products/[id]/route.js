import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Log from "../../../../models/Log";
import { decryptSerialKey, encryptSerialKey } from "@/lib/serialKeyEncryption";
import {
  assignStoreDisplayOrder,
  normalizeStoreDisplayOrder,
} from "@/lib/storeDisplayOrder";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    const product = rows[0];
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    const response = { ...product };
    if (response.requiresSerialKeys && response.serialKeys?.length > 0) {
      const serialKeys = typeof response.serialKeys === "string"
        ? JSON.parse(response.serialKeys)
        : response.serialKeys;
      response.serialKeys = serialKeys.map((keyObj) => ({
        ...keyObj,
        key: decryptSerialKey(keyObj.key),
      }));
    }
    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
export async function PATCH(request, { params }) {
  // Test encryption
  const testKey = "TEST-1234-5678";
  const encrypted = encryptSerialKey(testKey);
  const decrypted = decryptSerialKey(encrypted);
  console.log("Encryption test:", { original: testKey, encrypted, decrypted });
  try {
    const { id } = params;
    const updateData = await request.json();
    // const currentUser = await getCurrentUser();

    if (!updateData.title) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    if (updateData.price === null) {
      return NextResponse.json(
        { message: "Price is required" },
        { status: 400 }
      );
    }

    if (updateData.warehouseInventory) {
      for (const warehouse of updateData.warehouseInventory) {
        if (warehouse.inventory === null) {
          return NextResponse.json(
            { message: "Inventory is required for each warehouse" },
            { status: 400 }
          );
        }
      }
    }

    if (updateData.productVariants) {
      for (const variant of updateData.productVariants) {
        if (variant.price === null) {
          return NextResponse.json(
            { message: "Price is required for each variant" },
            { status: 400 }
          );
        }
        for (const warehouse of variant.warehouseInventory) {
          if (warehouse.inventory === null) {
            return NextResponse.json(
              {
                message:
                  "Inventory is required for each variant in each warehouse",
              },
              { status: 400 }
            );
          }
        }
      }
    }
    // Get current product to check if inventory changed
    const [currentProductRows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    const currentProduct = currentProductRows[0];
    if (!currentProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check if inventory has changed and ...
      if (typeof updateData.inventory === 'number' && 
          updateData.inventory !== currentProduct.inventory) {
        
        const oldInventory = currentProduct.inventory || 0;
        const newInventory = updateData.inventory;
        
        // Create inventory in/out record
        const inventoryChange = new InventoryInOut({
          productId: id,
          productName: currentProduct.title || "Unknown Product",
          quantity: newInventory - oldInventory,
          oldQuantity: oldInventory,
          newQuantity: newInventory,
          date: new Date(),
          type: newInventory > oldInventory ? "IN" : "OUT",
          description: `Inventory ${newInventory > oldInventory ? "added" : "removed"} by ${currentUser.username} via product edit`
        });
        
        // Save the inventory record
        await inventoryChange.save();
      }

      // Handle image updates
      if (updateData.images) {
        const updatedImages = await Promise.all(
          updateData.images.map(async (imageName) => {
            if (imageName.startsWith("temp_")) {
              // This is a new image, finalize it
              const response = await fetch(
                `${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/products/images`,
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
            return imageName; // This is an existing image, keep as is
          })
        );

        updateData.images = updatedImages;
      }

      // Encrypt serial keys if present
      if (updateData.requiresSerialKeys && updateData.serialKeys?.length > 0) {
        updateData.serialKeys = updateData.serialKeys.map((keyObj) => ({
          ...keyObj,
          key: encryptSerialKey(keyObj.key),
        }));
      }

      if (updateData.showInStore === false) {
        updateData.storeDisplayOrder = null;
      }
    if ("storeDisplayOrder" in updateData) {
      updateData.storeDisplayOrder = normalizeStoreDisplayOrder(
        updateData.storeDisplayOrder
      );

      if (updateData.storeDisplayOrder) {
        updateData.showInStore = true;
        await assignStoreDisplayOrder(
          currentProduct.client || "Alalba",
          id,
          updateData.storeDisplayOrder
        );
      }
    }

    // Update product in MySQL
    const updateFields = [];
    const updateValues = [];
    for (const [key, value] of Object.entries(updateData)) {
      updateFields.push(`\`${key}\` = ?`);
      updateValues.push(value);
    }
    updateValues.push(id);
    const [updateResult] = await db.query(
      `UPDATE products SET ${updateFields.join(", ")} WHERE id = ?`,
      updateValues
    );

    if (!updateResult.affectedRows) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Retrieve the updated product
    const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    const updatedProduct = rows[0];

    await db.query(
      `INSERT INTO logs (username, page, title) VALUES (?, ?, ?)`,
      [currentUser.username, "Product", `Product \"${updatedProduct.title}\" is edited`]
    );

    return NextResponse.json({
      message: "Product updated",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

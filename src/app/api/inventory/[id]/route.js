import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import Product from "../../../../models/products";
import InventoryInOut from "../../../../models/inventoryInOut";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

export async function PATCH(req, { params }) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectMongoDB();

  try {
    const { id } = params; // The ID of the variant to update
    const updateData = await req.json(); // Expecting { inventory: number } or { inStock: boolean }

    // Initialize the update operation
    const updateOperation = {};

    // Get current product to know the old inventory value
    const currentProduct = await Product.findById(id);
    if (!currentProduct) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const oldInventory = currentProduct.inventory || 0;
    let newInventory = oldInventory;

    // Check if inventory is provided and is a number
    if (typeof updateData.inventory === "number") {
      updateOperation.inventory = updateData.inventory; // Update operation
      newInventory = updateData.inventory;

      // Create inventory in/out record
      const inventoryChange = new InventoryInOut({
        productId: id,
        productName: currentProduct.title || "Unknown Product", // Add product name
        quantity: newInventory - oldInventory,
        oldQuantity: oldInventory,
        newQuantity: newInventory,
        date: new Date(),
        type: newInventory > oldInventory ? "IN" : "OUT",
        description:
          updateData.description ||
          `Inventory ${newInventory > oldInventory ? "added" : "removed"} by ${currentUser.username}`,
      });

      // Save the inventory record
      await inventoryChange.save();
    }

    // Check if inStock is provided and is a boolean
    if (typeof updateData.inStock === "boolean") {
      updateOperation.inStock = updateData.inStock; // Directly update the product's inStock status
    }

    // If neither field is provided, return a bad request response
    if (Object.keys(updateOperation).length === 0) {
      return NextResponse.json(
        { message: "No valid fields to update" },
        { status: 400 }
      );
    }

    // Update the product
    const updatedProduct = await Product.updateOne(
      { _id: id }, // Find the product by its ID
      { $set: updateOperation } // Update the inventory and/or inStock fields
    );

    if (updatedProduct.modifiedCount === 0) {
      return NextResponse.json(
        { message: "Product not found or no change made" },
        { status: 404 }
      );
    }

    // Optionally fetch the updated product to return it
    const product = await Product.findById(id);

    return NextResponse.json({
      message: "Product updated successfully",
      product, // Include the updated product in the response
    });
  } catch (err) {
    console.error("Error updating product variant:", err);
    return NextResponse.json(
      { message: err.message, stack: err.stack },
      { status: 500 }
    );
  }
}
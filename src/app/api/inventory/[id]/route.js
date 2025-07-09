import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import Product from "../../../../models/products";

export async function PATCH(req, { params }) {
  await connectMongoDB();

  try {
    const { id } = params; // The ID of the variant to update
    const updateData = await req.json(); // Expecting { inventory: number } or { inStock: boolean }

    // Initialize the update operation
    const updateOperation = {};

    // Check if inventory is provided and is a number
    if (typeof updateData.inventory === "number") {
      updateOperation.inventory = updateData.inventory; // Directly update the product's inventory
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

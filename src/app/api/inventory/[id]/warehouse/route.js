import { connectMongoDB } from "../../../../../lib/mongodb";
import { NextResponse } from "next/server";
import Product from "../../../../../models/products";

export async function PATCH(req, { params }) {
  await connectMongoDB();

  try {
    const { id } = params; // The ID of the variant to update
    const updateData = await req.json(); // Expecting { inventory: number } or { inStock: boolean }

    // Initialize the update operation
    const updateOperation = {};
    
    updateOperation.warehouseInventory = updateData.warehouseInventory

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

    return NextResponse.json({
      message: "Product updated successfully",
    });
  } catch (err) {
    console.error("Error updating product:", err);
    return NextResponse.json(
      { message: err.message, stack: err.stack },
      { status: 500 }
    );
  }
}

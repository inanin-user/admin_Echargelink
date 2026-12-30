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
  
      // Check if inventory is provided and is a number
      if (typeof updateData.inventory === 'number') {
        updateOperation["productVariants.$.inventory"] = updateData.inventory;
      } 
  
      // Check if inStock is provided and is a boolean
      if (typeof updateData.inStock === 'boolean') {
        updateOperation["productVariants.$.inStock"] = updateData.inStock;
      }
  
      // If neither field is provided, return a bad request response
      if (Object.keys(updateOperation).length === 0) {
        return NextResponse.json(
          { message: "No valid fields to update" },
          { status: 400 }
        );
      }
  
      // Update the product variant
      const updatedProduct = await Product.updateOne(
        { "productVariants.id": id }, // Find the product variant by ID
        { $set: updateOperation } // Update the inventory and/or inStock fields
      );
  
      if (updatedProduct.modifiedCount === 0) {
        return NextResponse.json(
          { message: "Variant not found or no change made" },
          { status: 404 }
        );
      }

      console.log(updateData)
  
      return NextResponse.json({
        message: "Product variant updated successfully",
        product: updateData, // Include the updated variant in the response
      });
    } catch (err) {
      console.error("Error updating product variant:", err);
      return NextResponse.json(
        { message: err.message, stack: err.stack },
        { status: 500 }
      );
    }
  }
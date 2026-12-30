import { connectMongoDB } from "../../../../../lib/mongodb";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
import Product from "../../../../../models/products";
import Log from "../../../../../models/Log";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updateData = await request.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    if (updateData.showInStore === false) {
      updateData.storeDisplayOrder = null;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await Log.create({
      title: `Product "${updatedProduct.title}" visibility is ${
        updatedProduct.showInStore ? "enabled" : "disabled"
      }`,
      page: "Product",
      username: currentUser.username,
      // client: currentUser.client
    });
    return NextResponse.json({
      message: "Product visibility updated successfully",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("Error updating product visibility:", err);
    return NextResponse.json(
      { message: err.message, stack: err.stack },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Product from "../../../../../models/products";
import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import {
  assignStoreDisplayOrder,
  normalizeStoreDisplayOrder,
} from "../../../../../lib/storeDisplayOrder";

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const { storeDisplayOrder } = await request.json();

    await connectMongoDB();
    await getCurrentUser();

    const product = await Product.findById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const order = normalizeStoreDisplayOrder(storeDisplayOrder);
    const update = { storeDisplayOrder: order };

    if (order) {
      update.showInStore = true;
      await assignStoreDisplayOrder(product.client || "Alalba", id, order);
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, update, {
      new: true,
    });

    return NextResponse.json({
      message: "Homepage order updated",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating homepage order:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

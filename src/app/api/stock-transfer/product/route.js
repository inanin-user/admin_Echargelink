import { connectMongoDB } from "../../../../lib/mongodb";
import Product from "../../../../models/products";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { id, manageVariants } = await request.json();
    await connectMongoDB();
    if (manageVariants) {
      const product = await Product.findOne({
        "productVariants.id": id,
      });
      if (!product) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(product);
    } else {
      const product = await Product.findById(id);
      if (!product) {
        return NextResponse.json(
          { error: "Product not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(product);
    }
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

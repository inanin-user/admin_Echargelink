import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Product from "../../../../../models/products";

export async function PATCH(request, { params }) {
  try {
    await connectMongoDB();
    const { id } = params;
    const updateData = await request.json();

    if (updateData.images) {
      const updatedImages = await Promise.all(
        updateData.images.map(async (imageName) => {
          if (imageName.startsWith("temp_")) {
            // This is a new image, finalize it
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
          return imageName; // This is an existing image, keep as is
        })
      );

      updateData.images = updatedImages;
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (err) {
    console.error("Error updating product:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

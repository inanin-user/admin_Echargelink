import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Product from "../../../../models/products";
import { getCurrentUser } from "@/lib/getCurrentUser";
import Log from "../../../../models/Log";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    await connectMongoDB();
    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const updateData = await request.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    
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
              { message: "Inventory is required for each variant in each warehouse" },
              { status: 400 }
            );
          }
        }
      }
    }
    // Handle image updates
    if (updateData.images) {
      const updatedImages = await Promise.all(updateData.images.map(async (imageName) => {
        if (imageName.startsWith('temp_')) {
          // This is a new image, finalize it
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/images`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tempFileName: imageName,
              newFileName: imageName.replace('temp_', ''),
              productId: id
            })
          });

          if (response.ok) {
            const { finalImageUrl } = await response.json();
            return finalImageUrl;
          } else {
            throw new Error('Failed to finalize image');
          }
        }
        return imageName; // This is an existing image, keep as is
      }));

      updateData.images = updatedImages;
    }



    const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    await Log.create({
      title: `Product "${updatedProduct.title}" is edited`,
      page: "Product",
      username: currentUser.username,
      client: currentUser.client
    });

    return NextResponse.json({
      message: "Product updated",
      product: updatedProduct,
    });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
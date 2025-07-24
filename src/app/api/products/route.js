import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Product from "../../../models/products";
import Log from "../../../models/Log";
import Categories from "../../../models/categories";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { encryptSerialKey } from "../../../lib/serialKeyEncryption"

export async function POST(req) {
  try {
    const productData = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    console.log(currentUser);

    if (!productData.title) {
      return NextResponse.json(
        { message: "Title is required" },
        { status: 400 }
      );
    }

    if (productData.price === null) {
      return NextResponse.json(
        { message: "Price is required" },
        { status: 400 }
      );
    }

    if (productData.warehouseInventory) {
      for (const warehouse of productData.warehouseInventory) {
        if (warehouse.inventory === null) {
          return NextResponse.json(
            { message: "Inventory is required for each warehouse" },
            { status: 400 }
          );
        }
      }
    }

    if (productData.productVariants) {
      for (const variant of productData.productVariants) {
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

    // Encrypt serial keys if present
    if (productData.requiresSerialKeys && productData.serialKeys?.length > 0) {
      productData.serialKeys = productData.serialKeys.map((keyObj) => ({
        ...keyObj,
        key: encryptSerialKey(keyObj.key),
      }));
    }

    const newProduct = await Product.create({
      ...productData,
      client: "Alalba",
    });

    await Log.create({
      title: `Product "${productData.title}" is created`,
      page: "Product",
      username: currentUser.username,
      client: "Alalba",
    });

    return NextResponse.json(
      { message: "Product added", id: newProduct._id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error saving product:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    // Delete products
    const result = await Product.deleteMany({ _id: { $in: ids } });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { message: "No products found to delete" },
        { status: 404 }
      );
    }

    // Update categories by removing deleted product IDs
    await Categories.updateMany(
      { products: { $in: ids } },
      { $pull: { products: { $in: ids } } }
    );

    await Log.create({
      title: `${result.deletedCount} product(s) deleted`,
      page: "Product",
      username: currentUser.username,
      client: "Alalba",
    });

    return NextResponse.json(
      {
        message: `${result.deletedCount} product(s) deleted successfully and categories updated`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting products and updating categories:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

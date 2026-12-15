import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Product from "../../../models/products";
import InventoryInOut from "../../../models/inventoryInOut";
import Log from "../../../models/Log";
import Categories from "../../../models/categories";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { encryptSerialKey } from "../../../lib/serialKeyEncryption"
import {
  assignStoreDisplayOrder,
  normalizeStoreDisplayOrder,
} from "../../../lib/storeDisplayOrder";

export async function POST(req) {
  try {
    const productData = await req.json();
    await connectMongoDB();
    const currentUser = await getCurrentUser();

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

    const client = "Alalba";
    productData.storeDisplayOrder = normalizeStoreDisplayOrder(
      productData.storeDisplayOrder
    );

    if (productData.storeDisplayOrder) {
      productData.showInStore = true;
      await assignStoreDisplayOrder(client, null, productData.storeDisplayOrder);
    }

    const newProduct = await Product.create({
      ...productData,
      client,
    });

    await Product.collection.updateMany(
      {
        client,
        _id: { $ne: newProduct._id },
        sortOrder: { $exists: true },
      },
      { $inc: { sortOrder: 1 } }
    );
    await Product.collection.updateOne(
      { _id: newProduct._id },
      { $set: { sortOrder: 1 } }
    );

    // Create inventory in/out record if there's initial inventory
    if (productData.inventory > 0) {
      const inventoryChange = new InventoryInOut({
        productId: newProduct._id,
        productName: productData.title,
        quantity: productData.inventory,
        oldQuantity: 0,
        newQuantity: productData.inventory,
        date: new Date(),
        type: "IN",
        description: `Initial inventory set by ${currentUser.username} during product creation`
      });
      
      await inventoryChange.save();
    }

    // Handle warehouse inventory if it exists
    if (productData.warehouseInventory && !productData.manageVariants) {
      for (const warehouse of productData.warehouseInventory) {
        if (warehouse.inventory > 0) {
          const inventoryChange = new InventoryInOut({
            productId: newProduct._id,
            productName: productData.title,
            quantity: warehouse.inventory,
            oldQuantity: 0,
            newQuantity: warehouse.inventory,
            date: new Date(),
            type: "IN",
            description: `Initial inventory set for warehouse ${warehouse.warehouseName} by ${currentUser.username}`
          });
          
          await inventoryChange.save();
        }
      }
    }

    // Handle variant inventory if it exists
    if (productData.manageVariants && productData.productVariants) {
      for (const variant of productData.productVariants) {
        if (variant.inventory > 0) {
          const inventoryChange = new InventoryInOut({
            productId: variant._id || newProduct._id,
            productName: `${productData.title} - ${variant.name}`,
            quantity: variant.inventory,
            oldQuantity: 0,
            newQuantity: variant.inventory,
            date: new Date(),
            type: "IN",
            description: `Initial variant inventory set by ${currentUser.username}`
          });
          
          await inventoryChange.save();
        }
      }
    }

    await Log.create({
      title: `Product "${productData.title}" is created`,
      page: "Product",
      username: currentUser.username,
      // client: "Alalba",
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
      // client: "Alalba",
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

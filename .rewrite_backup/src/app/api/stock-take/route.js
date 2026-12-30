import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import StockTake from "../../../models/stocktake";
import Client from "../../../models/client";
import Product from "../../../models/products";
import InventoryInOut from "../../../models/inventoryInOut";

export async function GET(req) {
  try {
    await connectMongoDB();
    const stockTake = await StockTake.find({ client: "Alalba" }).sort({
      createdAt: -1,
    });
    return NextResponse.json(
      { message: "Fetched stock take", stockTake },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch stock take", error: err.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const useWarehouseInventory = false;

    const { item: product } = await req.json();

    if (product.manageVariants) {
      const productInDB = await Product.findOne({
        "productVariants.id": product.id,
      });

      if (!productInDB) {
        return NextResponse.json(404, "Product not found");
      }
      const variant = productInDB.productVariants.find(
        (variant) => variant.id === product.id
      );

      // Check if purchasedQuantity exists
      if (productInDB.purchasedQuantity !== undefined) {
        await Product.updateOne(
          { "productVariants.id": product.productId },
          { $inc: { purchasedQuantity: product.quantity } }
        );
      } else {
        await Product.updateOne(
          { "productVariants.id": product.productId },
          { $set: { purchasedQuantity: product.quantity } }
        );
      }

      if (product.variantTrackInventory) {
        if (useWarehouseInventory) {
          // Verify all warehouse quantities are valid
          const invalidWarehouse = product.warehouseQuantity.find((wh) => {
            const warehouseStock = variant.warehouseInventory.find(
              (w) => w.warehouseCode === wh.warehouseCode
            );
            return !warehouseStock || warehouseStock.inventory < wh.quantity;
          });

          if (invalidWarehouse) {
            return NextResponse.json({
              message: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode} for variant ${variant.title}`,
              status: 400,
            });
          }

          // Update all warehouse inventories for the variant
          for (const wh of product.warehouseQuantity) {
            if (wh.quantity > 0) {
              // Get current warehouse inventory before update
              const currentWarehouse = variant.warehouseInventory.find(
                (w) => w.warehouseCode === wh.warehouseCode
              );
              const oldQuantity = currentWarehouse?.inventory || 0;
              const newQuantity = oldQuantity - wh.quantity;
              
              await Product.updateOne(
                {
                  "productVariants.id": product.id,
                },
                {
                  $inc: {
                    "productVariants.$[variant].warehouseInventory.$[warehouse].inventory":
                      -wh.quantity,
                  },
                },
                {
                  arrayFilters: [
                    { "variant.id": product.id },
                    { "warehouse.warehouseCode": wh.warehouseCode },
                  ],
                }
              );
              
              // Create inventory in/out record for warehouse
              await InventoryInOut.create({
                productId: product.id,
                productName: `${productInDB.title} - ${variant.name} (${wh.warehouseCode})`,
                quantity: -wh.quantity,
                oldQuantity: oldQuantity,
                newQuantity: newQuantity,
                date: new Date(),
                type: "OUT",
                description: `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
              });
            }
          }
        } else {
          // Check if there's enough inventory
          if (variant.inventory >= product.quantity) {
            const oldQuantity = variant.inventory;
            const newQuantity = oldQuantity - product.quantity;
            
            // Update inventory directly in the database
            await Product.updateOne(
              { "productVariants.id": product.id },
              { $inc: { "productVariants.$.inventory": -product.quantity } }
            );
            
            // Create inventory in/out record for variant
            await InventoryInOut.create({
              productId: product.id,
              productName: `${productInDB.title} - ${variant.name}`,
              quantity: -product.quantity,
              oldQuantity: oldQuantity,
              newQuantity: newQuantity,
              date: new Date(),
              type: "OUT",
              description: `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
            });
          } else {
            return NextResponse.json(400, "Insufficient inventory");
          }
        }
      }
    } else {
      const productInDB = await Product.findById(product.id);

      if (!productInDB) {
        return NextResponse.json(404, "Product not found");
      }

      // Check if purchasedQuantity exists
      if (productInDB.purchasedQuantity !== undefined) {
        await Product.updateOne(
          { _id: product.productId },
          { $inc: { purchasedQuantity: product.quantity } }
        );
      } else {
        await Product.updateOne(
          { _id: product.productId },
          { $set: { purchasedQuantity: product.quantity } }
        );
      }

      if (product.trackInventory) {
        if (useWarehouseInventory) {
          // Verify all warehouse quantities are valid
          const invalidWarehouse = product.warehouseQuantity.find((wh) => {
            const warehouseStock = productInDB.warehouseInventory.find(
              (w) => w.warehouseCode === wh.warehouseCode
            );
            return !warehouseStock || warehouseStock.inventory < wh.quantity;
          });

          if (invalidWarehouse) {
            return NextResponse.json(
              400,
              `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`
            );
          }

          // Update all warehouse inventories
          for (const wh of product.warehouseQuantity) {
            if (wh.quantity > 0) {
              // Get current warehouse inventory before update
              const currentWarehouse = productInDB.warehouseInventory.find(
                (w) => w.warehouseCode === wh.warehouseCode
              );
              const oldQuantity = currentWarehouse?.inventory || 0;
              const newQuantity = oldQuantity - wh.quantity;
              
              await Product.updateOne(
                {
                  _id: product.id,
                  "warehouseInventory.warehouseCode": wh.warehouseCode,
                },
                {
                  $inc: {
                    "warehouseInventory.$.inventory": -wh.quantity,
                  },
                }
              );
              
              // Create inventory in/out record for warehouse
              await InventoryInOut.create({
                productId: product.id,
                productName: `${productInDB.title} (${wh.warehouseCode})`,
                quantity: -wh.quantity,
                oldQuantity: oldQuantity,
                newQuantity: newQuantity,
                date: new Date(),
                type: "OUT",
                description: `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
              });
            }
          }
        } else {
          if (productInDB.inventory >= product.quantity) {
            const oldQuantity = productInDB.inventory;
            const newQuantity = oldQuantity - product.quantity;
            
            await Product.updateOne(
              { _id: product.id },
              { $inc: { inventory: -product.quantity } }
            );
            
            // Create inventory in/out record
            await InventoryInOut.create({
              productId: product.id,
              productName: productInDB.title,
              quantity: -product.quantity,
              oldQuantity: oldQuantity,
              newQuantity: newQuantity,
              date: new Date(),
              type: "OUT",
              description: `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
            });
          } else {
            return NextResponse.json(400, "Insufficient inventory");
          }
        }
      }
    }

    try {
      const stockTake = await StockTake.create({
        username: currentUser.username,
        title: product.title,
        client: currentUser.client,
        sku: product.sku,
        description: product.description,
        productId: product.id,
        variant:
          product.manageVariants && product.options.length > 0
            ? product.options.map((option) => option.optionValue).join(", ")
            : "",
        useWarehouseInventory,
        ...(useWarehouseInventory
          ? {
              initialWarehouseQuantity: product.warehouseInventory.map(
                ({ warehouseCode, inventory }) => ({
                  warehouseCode,
                  quantity: inventory,
                })
              ),
              warehouseQuantity: product.warehouseQuantity,
            }
          : { initialQuantity: product.inventory, quantity: product.quantity }),
      });
      console.log("Created document:", stockTake);
    } catch (error) {
      console.error("Error creating document:", error);
    }

    return NextResponse.json(
      { message: "Stock take created" },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to create stock take", error: err.message },
      { status: 500 }
    );
  }
}

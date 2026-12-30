import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";
import { StockTake } from "@/mysql_types/stocktake";
import { Client } from "@/mysql_types/client";
import { Product } from "@/mysql_types/product";
import { InventoryInOut } from "@/mysql_types/inventoryInOut";

export async function GET(req) {
  try {
    const [rows] = await db.query(
      `SELECT * FROM stocktake WHERE client = ? ORDER BY createdAt DESC`,
      ["Alalba"]
    );
    const stockTake = rows;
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
    const currentUser = await getCurrentUser();
    const useWarehouseInventory = false;

    const { item: product } = await req.json();

    if (product.manageVariants) {
      const [variantRows] = await db.query(
        `SELECT * FROM product_variants WHERE id = ?`,
        [product.id]
      );
      const variant = variantRows[0];

      if (!variant) {
        return NextResponse.json({ message: "Product not found" }, { status: 404 });
      }

      // Check if purchasedQuantity exists
      if (variant.purchasedQuantity !== undefined) {
        await db.query(
          `UPDATE product_variants SET purchasedQuantity = purchasedQuantity + ? WHERE id = ?`,
          [product.quantity, product.productId]
        );
      } else {
        await db.query(
          `UPDATE product_variants SET purchasedQuantity = ? WHERE id = ?`,
          [product.quantity, product.productId]
        );
      }

      if (product.variantTrackInventory) {
        if (useWarehouseInventory) {
          // Verify all warehouse quantities are valid
          let invalidWarehouse = null;
          for (const wh of product.warehouseQuantity) {
            const [invRows] = await db.query(
              `SELECT inventory FROM product_warehouse_inventory WHERE variantId = ? AND warehouseCode = ?`,
              [product.id, wh.warehouseCode]
            );
            const inventory = invRows[0] ? invRows[0].inventory : null;
            if (!inventory || inventory < wh.quantity) {
              invalidWarehouse = { warehouseCode: wh.warehouseCode };
              break;
            }
          }

          if (invalidWarehouse) {
            return NextResponse.json(
              {
                message: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode} for variant ${variant.title}`,
                status: 400,
              },
              { status: 400 }
            );
          }

          // Update all warehouse inventories for the variant
          for (const wh of product.warehouseQuantity) {
            if (wh.quantity > 0) {
              await db.query(
                `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE variantId = ? AND warehouseCode = ?`,
                [wh.quantity, product.id, wh.warehouseCode]
              );
            }
          }
        }
      }
    }
                },
                {
                  arrayFilters: [
                    { "variant.id": product.id },
                    { "warehouse.warehouseCode": wh.warehouseCode },
                  ],
                }
              );
              
              // Create inventory in/out record for warehouse
              await db.query(
                `INSERT INTO inventory_in_out (productId, productName, quantity, oldQuantity, newQuantity, date, type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                  product.id,
                  `${productInDB.title} - ${variant.name} (${wh.warehouseCode})`,
                  -wh.quantity,
                  oldQuantity,
                  newQuantity,
                  new Date(),
                  "OUT",
                  `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
                ]
              );
            }
          }
        } else {
          // Check if there's enough inventory
          if (variant.inventory >= product.quantity) {
            const oldQuantity = variant.inventory;
            const newQuantity = oldQuantity - product.quantity;
            
            // Update inventory directly in the database
            await db.query(
              `UPDATE product_variants SET inventory = ? WHERE id = ?`,
              [newQuantity, product.id]
            );
            
            // Create inventory in/out record for variant
            await db.query(
              `INSERT INTO inventory_in_out (productId, productName, quantity, oldQuantity, newQuantity, date, type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                product.id,
                `${productInDB.title} - ${variant.name}`,
                -product.quantity,
                oldQuantity,
                newQuantity,
                new Date(),
                "OUT",
                `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
              ]
            );
          } else {
            return NextResponse.json(400, "Insufficient inventory");
          }
        }
      }
    } else {
      const productInDB = await db.query(
        `SELECT * FROM products WHERE id = ?`,
        [product.id]
      );
      const productRows = productInDB[0];
      const productData = productRows[0];
      
      if (!productData) {
        return NextResponse.json(404, "Product not found");
      }
      // Check \n\n"\n\n"\n
      //?\n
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
              
              await db.query(
                `UPDATE product_warehouse_inventory SET inventory = ? WHERE productId = ? AND warehouseCode = ?`,
                [newQuantity, product.id, wh.warehouseCode]
              );
              
              // Create inventory in/out record for warehouse
              await db.query(
                `INSERT INTO inventory_in_out (productId, productName, quantity, oldQuantity, newQuantity, date, type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                  product.id,
                  `${productInDB.title} (${wh.warehouseCode})`,
                  -wh.quantity,
                  oldQuantity,
                  newQuantity,
                  new Date(),
                  "OUT",
                  `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
                ]
              );
            }
          }
        } else {
          if (productInDB.inventory >= product.quantity) {
            const oldQuantity = productInDB.inventory;
            const new
          { $inc: { inventory: -product.quantity } }
        );
        
        // Create inventory in/out record
        await db.query(
          `INSERT INTO inventory_in_out (productId, productName, quantity, oldQuantity, newQuantity, date, type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            product.id,
            productInDB.title,
            -product.quantity,
            oldQuantity,
            newQuantity,
            new Date(),
            "OUT",
            `Defective product removed by ${currentUser.username} - ${product.description || "No description"}`
          ]
        );
      } else {
        return NextResponse.json(400, "Insufficient inventory");
      }
    }
  }
}

try {
  const stockTake = await db.query(
    `INSERT INTO stocktake (username, title, client, sku, description, productId, variant, useWarehouseInventory, initialWarehouseQuantity, warehouseQuantity, initialQuantity, quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      currentUser.username,
      product.title,
      currentUser.client,
      product.sku,
      product.description,
      product.id,
      product.manageVariants && product.options.length > 0
        ? product.options.map((option) => option.optionValue).join(", ")
        : "",
      useWarehouseInventory,
      useWarehouseInventory
        ? JSON.stringify(
            product.warehouseInventory.map((w) => ({
              warehouseCode: w.warehouseCode,
              quantity: w.inventory,
            }))
          )
        : null,
      useWarehouseInventory
        ? JSON.stringify(product.warehouseQuantity)
        : null,
      useWarehouseInventory ? null : product.inventory,
      useWarehouseInventory ? null : product.quantity
    ]
  );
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

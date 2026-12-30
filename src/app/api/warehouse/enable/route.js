import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
import db from "@/lib/db";

function parseJson(value, fallback = []) {
  if (Array.isArray(value) || (value && typeof value === "object")) {
    return value;
  }
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export async function PATCH(req) {
  try {
    const { useWarehouseInventory } = await req.json();
    const currentUser = await getCurrentUser();

    // 1. Check backend user
    const [backendUserRows] = await db.query(
      "SELECT * FROM backend_users WHERE username = ? LIMIT 1",
      [currentUser.username]
    );
    const backendUser = backendUserRows[0];

    if (!backendUser) {
      return NextResponse.json(
        { message: "You are not authorized to perform this action" },
        { status: 403 }
      );
    }

    // 2. Check client
    const [clientRows] = await db.query(
      "SELECT * FROM clients WHERE name = ? LIMIT 1",
      [backendUser.client]
    );
    const client = clientRows[0];

    if (!client) {
      return NextResponse.json(
        { message: "You are not authorized to perform this action" },
        { status: 403 }
      );
    }

    // 3. Update client setting
    await db.query(
      "UPDATE clients SET use_warehouse_inventory = ? WHERE id = ?",
      [useWarehouseInventory ? 1 : 0, client.id]
    );

    const clientName = client.name;

    // 4. Fetch client records from MySQL
    const [clientProducts] = await db.query(
      "SELECT * FROM products WHERE client = ?",
      [clientName]
    );
    const [clientOrders] = await db.query(
      "SELECT * FROM orders WHERE client = ?",
      [clientName]
    );
    const [clientQuotations] = await db.query(
      "SELECT * FROM quotations WHERE client = ?",
      [clientName]
    );

    if (useWarehouseInventory) {
      await db.query(
        "INSERT INTO warehouses (code, name, location, client) VALUES (?, ?, ?, ?)",
        ["DEF", "Default Warehouse", "", clientName]
      );

      for (const product of clientProducts) {
        if (!product.manage_variants) {
          const warehouseInventory = [
            {
              warehouseCode: "DEF",
              inventory: product.inventory ?? 0,
              inStock: Boolean(product.in_stock),
            },
          ];

          await db.query(
            "UPDATE products SET warehouse_inventory = ? WHERE id = ?",
            [JSON.stringify(warehouseInventory), product.id]
          );
        } else {
          const productVariants = parseJson(product.product_variants, []);
          const updatedVariants = productVariants.map((variant) => ({
            ...variant,
            warehouseInventory: [
              {
                warehouseCode: "DEF",
                inventory: variant.inventory ?? 0,
                inStock: Boolean(variant.inStock),
              },
            ],
          }));

          await db.query(
            "UPDATE products SET product_variants = ?, warehouse_inventory = ? WHERE id = ?",
            [JSON.stringify(updatedVariants), JSON.stringify([]), product.id]
          );
        }
      }

      for (const order of clientOrders) {
        const products = parseJson(order.products, []);
        const updatedProducts = products.map((product) => ({
          ...product,
          warehouseQuantity: [
            {
              warehouseCode: "DEF",
              quantity: product.quantity ?? 0,
            },
          ],
        }));

        await db.query("UPDATE orders SET products = ? WHERE id = ?", [
          JSON.stringify(updatedProducts),
          order.id,
        ]);
      }

      for (const quotation of clientQuotations) {
        const products = parseJson(quotation.products, []);
        const updatedProducts = products.map((product) => ({
          ...product,
          warehouseQuantity: [
            {
              warehouseCode: "DEF",
              quantity: product.quantity ?? 0,
            },
          ],
        }));

        await db.query("UPDATE quotations SET products = ? WHERE id = ?", [
          JSON.stringify(updatedProducts),
          quotation.id,
        ]);
      }

      await db.query(
        "INSERT INTO logs (title, page, username) VALUES (?, ?, ?)",
        ["Warehouse inventory enabled", "Warehouse", currentUser.username]
      );
    } else {
      await db.query("DELETE FROM warehouses WHERE client = ?", [clientName]);

      for (const product of clientProducts) {
        if (!product.manage_variants) {
          const warehouseInventory = parseJson(product.warehouse_inventory, []);
          const combinedInventory = warehouseInventory.reduce(
            (sum, wh) => sum + (wh.inventory ?? 0),
            0
          );

          await db.query(
            "UPDATE products SET inventory = ?, warehouse_inventory = ? WHERE id = ?",
            [combinedInventory, JSON.stringify([]), product.id]
          );
        } else {
          const productVariants = parseJson(product.product_variants, []);
          const updatedVariants = productVariants.map((variant) => {
            const whList = Array.isArray(variant.warehouseInventory)
              ? variant.warehouseInventory
              : [];
            const combinedInventory = whList.reduce(
              (sum, wh) => sum + (wh.inventory ?? 0),
              0
            );
            return { ...variant, inventory: combinedInventory };
          });

          for (const variant of updatedVariants) {
            await db.query(
              "UPDATE product_variants SET inventory = ? WHERE product_id = ? AND id = ?",
              [variant.inventory, product.id, variant.id]
            );
          }

          await db.query(
            "UPDATE products SET product_variants = ? WHERE id = ?",
            [JSON.stringify(updatedVariants), product.id]
          );
        }
      }

      for (const order of clientOrders) {
        const products = parseJson(order.products, []);
        const updatedProducts = products.map((product) => {
          const updated = { ...product };
          if (Array.isArray(updated.warehouseQuantity)) {
            updated.quantity = updated.warehouseQuantity.reduce(
              (acc, warehouse) => acc + (warehouse.quantity ?? 0),
              0
            );
            delete updated.warehouseQuantity;
          }
          return updated;
        });

        await db.query("UPDATE orders SET products = ? WHERE id = ?", [
          JSON.stringify(updatedProducts),
          order.id,
        ]);
      }

      for (const quotation of clientQuotations) {
        const products = parseJson(quotation.products, []);
        const updatedProducts = products.map((product) => {
          const updated = { ...product };
          if (Array.isArray(updated.warehouseQuantity)) {
            updated.quantity = updated.warehouseQuantity.reduce(
              (acc, warehouse) => acc + (warehouse.quantity ?? 0),
              0
            );
            delete updated.warehouseQuantity;
          }
          return updated;
        });

        await db.query("UPDATE quotations SET products = ? WHERE id = ?", [
          JSON.stringify(updatedProducts),
          quotation.id,
        ]);
      }

      await db.query(
        "INSERT INTO logs (title, page, username) VALUES (?, ?, ?)",
        ["Warehouse inventory disabled", "Warehouse", currentUser.username]
      );
    }

    return NextResponse.json(
      { message: "Updated warehouse settings" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating warehouse settings:", error);
    return NextResponse.json(
      { message: "Failed to update warehouse settings", error: error.message },
      { status: 500 }
    );
  }
}
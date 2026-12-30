import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    const [rows] = await db.execute("SELECT * FROM warehouses WHERE client = ?", ["Alalba"]);
    const warehouses = rows;

    return NextResponse.json(
      { message: "Fetched Warehouses", warehouses },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Warehouses", error },
      { status: 500 }
    );
  }
}
export async function PATCH(req) {
  try {
    const { editedWarehouse, selectedWarehouse } = await req.json();

    const currentUser = await getCurrentUser();

    const [warehouseRows] = await db.execute("SELECT * FROM warehouses WHERE code = ? AND client = ?", [editedWarehouse.code, "Alalba"]);
    const warehouse = warehouseRows[0];

    if (!warehouse) {
      return NextResponse.json(
        { message: "Warehouse not found" },
        { status: 404 }
      );
    }

    const [repeatRows] = await db.execute("SELECT * FROM warehouses WHERE code = ? AND client = ?", [editedWarehouse.code, "Alalba"]);
    const findRepeatWarehouseCode = repeatRows[0];

    if (
      findRepeatWarehouseCode &&
      findRepeatWarehouseCode.code !== selectedWarehouse.code
    ) {
      return NextResponse.json(
        { message: "Warehouse code already exists" },
        { status: 500 }
      );
    }

    const [clientProducts] = await db.execute("SELECT * FROM products WHERE client = ?", ["Alalba"]);
    for (const product of clientProducts) {
      if (!product.manageVariants) {
        // Update regular products
        product.warehouseInventory = product.warehouseInventory.map((inv) =>
          inv.warehouseCode === selectedWarehouse.code
            ? { ...inv, warehouseCode: editedWarehouse.code }
            : inv
        );
        await db.execute("UPDATE products SET warehouseInventory = ? WHERE id = ?", [JSON.stringify(product.warehouseInventory), product.id]);
      } else {
        // Update products with variants
        product.productVariants = product.productVariants.map((variant) => ({
          ...variant,
          warehouseInventory: variant.warehouseInventory.map((inv) =>
            inv.warehouseCode === selectedWarehouse.code
              ? { ...inv, warehouseCode: editedWarehouse.code }
              : inv
          ),
        }));
        await db.execute("UPDATE products SET productVariants = ? WHERE id = ?", [JSON.stringify(product.productVariants), product.id]);
      }
    }

    await db.execute("UPDATE warehouses SET code = ?, name = ?, location = ? WHERE id = ?", [editedWarehouse.code, editedWarehouse.name, editedWarehouse.address, warehouse.id]);

    await db.execute("INSERT INTO logs (username, page, title) VALUES (?, ?, ?)", [currentUser.username, "Warehouse", `Warehouse inventory edited`]);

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
export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    const warehouse = await req.json();

    const [codeRows] = await db.execute(
      "SELECT * FROM warehouses WHERE code = ? AND client = ?",
      [warehouse.code, "Alalba"]
    );
    if (codeRows.length > 0) {
      return NextResponse.json(
        { message: "Warehouse code already exists" },
        { status: 500 }
      );
    }

    if (warehouse.code === "") {
      return NextResponse.json(
        { message: "Warehouse code is required" },
        { status: 400 }
      );
    }

    await db.execute(
      "INSERT INTO warehouses (code, name, location, client) VALUES (?, ?, ?, ?)",
      [warehouse.code, warehouse.name, warehouse.address, "Alalba"]
    );

    const [productRows] = await db.execute(
      "SELECT * FROM products WHERE client = ?",
      ["Alalba"]
    );
    const [orderRows] = await db.execute(
      "SELECT * FROM orders WHERE client = ?",
      ["Alalba"]
    );

    for (const product of productRows) {
      if (!product.manageVariants) {
        const existing = JSON.parse(product.warehouseInventory || "[]");
        const newWarehouseInventory = [
          ...existing,
          {
            warehouseCode: warehouse.code,
            inventory: 0,
            inStock: false,
          },
        ];
        await db.execute(
          "UPDATE products SET warehouseInventory = ? WHERE id = ?",
          [JSON.stringify(newWarehouseInventory), product.id]
        );
      } else {
        const variants = JSON.parse(product.productVariants || "[]");
        const updatedVariants = variants.map((variant) => {
          const existingInv = JSON.parse(
            JSON.stringify(variant.warehouseInventory || [])
          );
          const newWarehouseInventory = [
            ...existingInv,
            {
              warehouseCode: warehouse.code,
              inventory: 0,
              inStock: false,
            },
          ];
          return { ...variant, warehouseInventory: newWarehouseInventory };
        });
        await db.execute(
          "UPDATE products SET productVariants = ? WHERE id = ?",
          [JSON.stringify(updatedVariants), product.id]
        );
      }
    }

    for (const order of orderRows) {
      const products = JSON.parse(order.products || "[]");
      const updatedProducts = products.map((product) => {
        const warehouseQuantity = product.warehouseQuantity || [];
        const newWarehouseQuantity = [
          ...warehouseQuantity,
          {
            warehouseCode: warehouse.code,
            quantity: 0,
          },
        ];
        return { ...product, warehouseQuantity: newWarehouseQuantity };
      });
      await db.execute(
        "UPDATE orders SET products = ? WHERE id = ?",
        [JSON.stringify(updatedProducts), order.id]
      );
    }
    await db.execute("INSERT INTO logs (title, page, username) VALUES (?, ?, ?)", [`Warehouse \"${warehouse.code}\" created`, "Warehouse", currentUser.username]);

    return NextResponse.json(
      { message: "Warehouse created", warehouse: newWarehouse },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating warehouse:", error);
    return NextResponse.json(
      { message: "Failed to create warehouse", error: error.message },
      { status: 500 }
    );
  }
}

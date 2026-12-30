import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function POST(req) {
  try {
    const { quotationId } = await req.json();
    const currentUser = await getCurrentUser();
    const client = await db.query("SELECT * FROM clients WHERE name = ?", [currentUser.client]);
    const useWarehouseInventory = client[0]?.useWarehouseInventory;

    // Fetch existing orders to determine the order number
    const quotation = await db.query("SELECT * FROM quotations WHERE id = ?", [quotationId]);
    console.log(quotation);

    if (!quotation[0]) {
      return NextResponse.json(
        { error: "Quotation not found" },
        { status: 404 }
      );
    }

    const customer = await db.query("SELECT * FROM customers WHERE email = ?", [quotation[0].email]);
    console.log(customer);
    if (!customer[0]) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      );
    }

    const { products } = quotation[0];
    for (const product of products) {
      if (product.manageVariants) {
        const productInDB = await db.query("SELECT * FROM products WHERE id = ?", [product.id]);

        if (!productInDB[0]) {
          if (!productInDB[0]) {
            return NextResponse.json(
              { error: "Product not found" },
              { status: 404 }
            );
          }
        }

        // Check if purchasedQuantity exists
        if (productInDB[0]?.purchasedQuantity !== undefined) {
          await db.query(
            "UPDATE products SET purchasedQuantity = purchasedQuantity + ? WHERE id = ?",
            [product.quantity, product.id]
          );
        } else {
          await db.query(
            "UPDATE products SET purchasedQuantity = ? WHERE id = ?",
            [product.quantity, product.id]
          );
        }

        const variant = productInDB[0]?.productVariants?.find(
          (variant) => variant.id === product.id
        );
        if (product.variantTrackInventory) {
          if (useWarehouseInventory) {
            // Verify all warehouse quantities are valid
            const invalidWarehouse = product.warehouseQuantity.find((wh) => {
              const warehouseStock = variant?.warehouseInventory?.find(
                (w) => w.warehouseCode === wh.warehouseCode
              );
              return !warehouseStock || warehouseStock.inventory < wh.quantity;
            });

            if (invalidWarehouse) {
              return NextResponse.json({
                error: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`,
                status: 400,
              });
            }

            // Update all warehouse inventories for the variant
            for (const wh of product.warehouseQuantity) {
              if (wh.quantity > 0) {
                await db.query(
                  "UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE productVariantId = ? AND warehouseCode = ?",
                  [wh.quantity, product.id, wh.warehouseCode]
                );
              }
            }
          } else {
            // Check if there's enough inventory
            const variantResult = await db.query(
              "SELECT pv.inventory, pv.title FROM product_variants pv WHERE pv.id = ? AND pv.productId = ?",
              [product.id, product.id]
            );
            if (variantResult[0] && variantResult[0].inventory >= product.quantity) {
              // Update inventory directly in the database
              await db.query(
                "UPDATE product_variants SET inventory = inventory - ? WHERE id = ?",
                [product.quantity, product.id]
              );
            } else {
              return NextResponse.json({
                error: `Insufficient inventory for ${variantResult[0]?.title ?? "unknown"}`,
                status: 400,
              });
            }
          }
        }
      } else {
        const productInDB = await db.query("SELECT * FROM products WHERE id = ?", [product.id]);

        if (!productInDB[0]) {
          return NextResponse.json(
            { error: "Product not found" },
            { status: 404 }
          );
        }

        // Check if purchasedQuantity exists
        if (productInDB[0].purchasedQuantity !== undefined) {
          await db.query(
            "UPDATE products SET purchasedQuantity = purchasedQuantity + ? WHERE id = ?",
            [product.quantity, product.id]
          );
        } else {
          await db.query(
            "UPDATE products SET purchasedQuantity = ? WHERE id = ?",
            [product.quantity, product.id]
          );
        }

        if (product.trackInventory) {
          if (useWarehouseInventory) {
            // Verify all warehouse quantities are valid
            const invalidWarehouse = product.warehouseQuantity.find(async (wh) => {
              const warehouseStock = await db.query(
                "SELECT inventory FROM product_warehouse_inventory WHERE productVariantId = ? AND warehouseCode = ?",
                [product.id, wh.warehouseCode]
              );
              return !warehouseStock[0] || warehouseStock[0].inventory < wh.quantity;
            });

            if (invalidWarehouse) {
              return NextResponse.json({
                error: `Insufficient inventory in warehouse ${invalidWarehouse.warehouseCode}`,
                status: 400,
              });
            }

            // Update all warehouse inventories
            for (const wh of product.warehouseQuantity) {
              if (wh.quantity > 0) {
                await db.query(
                  "UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE productVariantId = ? AND warehouseCode = ?",
                  [wh.quantity, product.id, wh.warehouseCode]
                );
              }
            }
          } else {
            if (productInDB[0].inventory >= product.quantity) {
              await db.query(
                "UPDATE products SET inventory = inventory - ? WHERE id = ?",
                [product.quantity, product.id]
              );
            } else {
              return NextResponse.json({
                error: `Insufficient inventory for ${variant.title}`,
                status: 400,
              });
            }
          }
        }
      }
    }

    const highestOrderResult = await db.query(
      "SELECT MAX(orderNumber) AS maxOrderNumber FROM orders"
    );
    const orderNumber =
      (highestOrderResult[0] && highestOrderResult[0].maxOrderNumber
        ? highestOrderResult[0].maxOrderNumber
        : 10000) + 1;

    const newOrderResult = await db.query(
      `INSERT INTO orders (client, name, email, phoneNumber, products, tax, delivery, discount, total, orderNumber, paid, fulfillment, paymentMethod, orderActivity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        currentUser.client,
        customer[0].name,
        quotation[0].email,
        customer[0].phoneNumber,
        JSON.stringify(quotation[0].products),
        quotation[0].tax,
        JSON.stringify({ name: "", rate: 0 }),
        JSON.stringify(quotation[0].discount),
        quotation[0].total,
        orderNumber,
        false,
        false,
        "",
        JSON.stringify([
          {
            title: `${customer[0].name} placed an order`,
            status: "create",
            description: [],
            createdAt: new Date(),
          },
        ]),
      ]
    );
    const newOrderId = newOrderResult.insertId;

    await db.query("UPDATE quotations SET status = ? WHERE id = ?", ["accepted", quotationId]);

    return NextResponse.json(
      {
        message: "Order created",
        id: newOrderId,
        orderNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { message: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

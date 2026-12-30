import { NextResponse } from "next/server";
import crypto from "crypto";
import db from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";

/** @typedef {import("@/mysql_types/orders").OrderRow} OrderRow */

const objectIdHexRegex = /^[0-9a-f]{24}$/i;

/**
 * @template T
 * @param {unknown} value
 * @param {T} fallback
 * @returns {T}
 */
function parseJsonOrFallback(value, fallback) {
  if (value == null) return fallback;
  if (typeof value === "string") {
    try {
      return /** @type {T} */ (JSON.parse(value));
    } catch {
      return fallback;
    }
  }
  return /** @type {T} */ (structuredClone(value));
}

/**
 * Maps a raw MySQL orders row into the OrderRow shape expected by consumers.
 *
 * @param {Record<string, any>} row
 * @returns {OrderRow}
 */
function mapOrderRow(row) {
  const name = parseJsonOrFallback(row.name, { english: "", chinese: "" });
  const products = parseJsonOrFallback(row.products, []);
  const delivery = parseJsonOrFallback(row.delivery, {});
  const discount = parseJsonOrFallback(row.discount, {});
  const orderActivity = parseJsonOrFallback(row.orderActivity, []);
  const paypalObject =
    row.paypalObject != null
      ? parseJsonOrFallback(row.paypalObject, undefined)
      : undefined;

  return {
    _id: String(row.id ?? row._id ?? ""),
    name,
    orderNumber: Number(row.orderNumber ?? 0),
    email: String(row.email ?? ""),
    phoneNumber: String(row.phoneNumber ?? ""),
    products: Array.isArray(products) ? products : [],
    tax: Number(row.tax ?? 0),
    delivery,
    discount,
    total: Number(row.total ?? 0),
    fulfillment: Boolean(row.fulfillment),
    paid: Boolean(row.paid),
    ...(row.paymentMethod != null ? { paymentMethod: String(row.paymentMethod) } : {}),
    orderActivity: Array.isArray(orderActivity) ? orderActivity : [],
    ...(row.client != null ? { client: String(row.client) } : {}),
    ...(row.appendix != null ? { appendix: String(row.appendix) } : {}),
    ...(row.void != null ? { void: Boolean(row.void) } : {}),
    ...(row.voidRemark != null ? { voidRemark: String(row.voidRemark) } : {}),
    ...(row.transactionId != null ? { transactionId: String(row.transactionId) } : {}),
    ...(paypalObject !== undefined ? { paypalObject } : {}),
  };
}

export async function GET() {
  try {
    const auth = await getCurrentUser();
    console.log("auth:" + auth);
    if (!auth) return {
      ok: false,
      response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
    const [rawRows] = await db.query(
      `SELECT *
       FROM orders
       WHERE client = ?
       ORDER BY created_at DESC`,
      ["Alalba"]
    );

    const rows = /** @type {Record<string, any>[]} */ (rawRows);
    /** @type {OrderRow[]} */
    const orders = rows;

    return NextResponse.json(
      { message: "Fetched Orders", orders },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to fetch Orders:", error);
    return NextResponse.json(
      { message: "Failed to fetch Orders", error: error?.message ?? String(error) },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const conn = await db.getConnection();
  try {
    const auth = await getCurrentUser();
    if (!auth) {
      conn.release();
      return {
        ok: false,
        response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
      };
    }

    const data = await req.json();
    const products = Array.isArray(data?.products) ? data.products : [];
    const username =
      auth.currentUser?.username ??
      auth.currentUser?.name ??
      auth.sessionUser?.email ??
      "system";

    await conn.beginTransaction();

    const [maxRaw] = await conn.query(
      `SELECT COALESCE(MAX(orderNumber), 10000) AS maxOrderNumber
       FROM orders
       WHERE client = ?
       FOR UPDATE`,
      ["Alalba"]
    );
    const maxRows = /** @type {{ maxOrderNumber?: number }[]} */ (maxRaw);
    const orderNumber = Number(maxRows?.[0]?.maxOrderNumber ?? 10000) + 1;

    const serialKeyUpdates = [];

    for (const product of products) {
      if (product.itemType !== "product") continue;

      const productLookupId = product.productId ?? product.id;

      if (product.requiresSerialKeys && product.serialKey) {
        serialKeyUpdates.push({
          productId: product.id,
          serialKeyId: product.serialKey.id ?? product.serialKey._id,
        });
        continue;
      }

      const qty = Number(product.quantity ?? 0);
      if (qty < 0) {
        await conn.rollback();
        return NextResponse.json({ message: "Quantity cannot be negative" }, { status: 400 });
      }

      if (product.manageVariants) {
        const [variantRaw] = await conn.query(
          `SELECT pv.id, pv.product_id, pv.title, pv.inventory, p.purchasedQuantity
           FROM product_variants pv
           INNER JOIN products p ON p.id = pv.product_id
           WHERE pv.id = ?
           LIMIT 1`,
          [product.id]
        );
        const variant = /** @type {any[]} */ (variantRaw)?.[0];
        if (!variant) {
          await conn.rollback();
          return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }

        await conn.query(
          `UPDATE products
           SET purchasedQuantity = COALESCE(purchasedQuantity, 0) + ?
           WHERE id = ?`,
          [qty, variant.product_id]
        );

        if (product.variantTrackInventory) {
          if (Number(variant.inventory) < qty) {
            await conn.rollback();
            return NextResponse.json({ message: "Insufficient inventory" }, { status: 400 });
          }
          await conn.query(
            `UPDATE product_variants
             SET inventory = inventory - ?
             WHERE id = ?`,
            [qty, product.id]
          );
        }
      } else {
        const [prodRaw] = await conn.query(
          `SELECT id, inventory, purchasedQuantity
           FROM products
           WHERE id = ?
           LIMIT 1`,
          [product.id]
        );
        const productInDB = /** @type {any[]} */ (prodRaw)?.[0];
        if (!productInDB) {
          await conn.rollback();
          return NextResponse.json({ message: "Product not found" }, { status: 404 });
        }

        await conn.query(
          `UPDATE products
           SET purchasedQuantity = COALESCE(purchasedQuantity, 0) + ?
           WHERE id = ?`,
          [qty, productLookupId || product.id]
        );

        if (product.trackInventory) {
          if (Number(productInDB.inventory) < qty) {
            await conn.rollback();
            return NextResponse.json({ message: "Insufficient inventory" }, { status: 400 });
          }
          await conn.query(
            `UPDATE products
             SET inventory = inventory - ?
             WHERE id = ?`,
            [qty, product.id]
          );
        }
      }
    }

    const orderId = crypto.randomBytes(12).toString("hex");
    const orderActivity = [
      {
        title: `${data?.name?.english ?? ""} placed an order (Created by ${username})`,
        status: "create",
        description: [],
        createdAt: new Date().toISOString(),
      },
    ];

    /** @type {OrderRow} */
    const orderPayload = {
      _id: orderId,
      name: data?.name ?? { english: "", chinese: "" },
      orderNumber,
      email: String(data?.email ?? ""),
      phoneNumber: String(data?.phoneNumber ?? ""),
      products,
      tax: Number(data?.tax ?? 0),
      delivery: data?.delivery ?? {},
      discount: data?.discount ?? {},
      total: Number(data?.total ?? 0),
      fulfillment: false,
      paid: false,
      ...(data?.paymentMethod != null ? { paymentMethod: String(data.paymentMethod) } : {}),
      orderActivity,
      client: "Alalba",
      ...(data?.appendix != null ? { appendix: String(data.appendix) } : {}),
      void: false,
      ...(data?.voidRemark != null ? { voidRemark: String(data.voidRemark) } : {}),
      ...(data?.transactionId != null ? { transactionId: String(data.transactionId) } : {}),
      ...(data?.paypalObject != null ? { paypalObject: data.paypalObject } : {}),
    };

    await conn.query(
      `INSERT INTO orders (
         id, name, orderNumber, email, phoneNumber, products, tax, delivery, discount,
         total, fulfillment, paid, paymentMethod, orderActivity, client, appendix,
         void, voidRemark, transactionId, paypalObject
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderPayload._id,
        JSON.stringify(orderPayload.name),
        orderPayload.orderNumber,
        orderPayload.email,
        orderPayload.phoneNumber,
        JSON.stringify(orderPayload.products),
        orderPayload.tax,
        JSON.stringify(orderPayload.delivery),
        JSON.stringify(orderPayload.discount),
        orderPayload.total,
        orderPayload.fulfillment ? 1 : 0,
        orderPayload.paid ? 1 : 0,
        orderPayload.paymentMethod ?? null,
        JSON.stringify(orderPayload.orderActivity),
        orderPayload.client,
        orderPayload.appendix ?? null,
        orderPayload.void ? 1 : 0,
        orderPayload.voidRemark ?? null,
        orderPayload.transactionId ?? null,
        orderPayload.paypalObject != null ? JSON.stringify(orderPayload.paypalObject) : null,
      ]
    );

    for (const update of serialKeyUpdates) {
      await conn.query(
        `UPDATE product_serial_keys
         SET isAssigned = 1, assignedAt = NOW(), assignedTo = ?
         WHERE id = ? AND product_id = ?`,
        [String(orderNumber), update.serialKeyId, update.productId]
      );
    }

    await conn.query(
      `INSERT INTO audit_logs (title, page, username)
       VALUES (?, ?, ?)`,
      [`Order #${orderNumber} is created`, "Orders", username]
    );

    await conn.commit();

    return NextResponse.json(
      {
        message: "Order created",
        id: orderPayload._id,
        orderNumber: orderPayload.orderNumber,
      },
      { status: 201 }
    );
  } catch (error) {
    await conn.rollback();
    console.error("Error creating order:", error);
    return NextResponse.json(
      { message: error?.message ?? "Error creating order" },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}

export async function PATCH(req) {
  const conn = await db.getConnection();
  try {
    const auth = await getCurrentUser();
    if (!auth) {
      conn.release();
      return {
      ok: false,
      response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
    }

    const { orderId, editProducts, newTotal, reasonForEditing = "" } =
      await req.json();

    if (typeof orderId !== "string" || !objectIdHexRegex.test(orderId)) {
      conn.release();
      return NextResponse.json({ message: "Invalid order ID" }, { status: 400 });
    }

    if (!Array.isArray(editProducts) || editProducts.length === 0) {
      conn.release();
      return NextResponse.json({ message: "No products to edit" }, { status: 400 });
    }

    const username =
      auth.currentUser?.username ??
      auth.currentUser?.name ??
      auth.sessionUser?.email ??
      "system";

    await conn.beginTransaction();

    const [orderRaw] = await conn.query(
      `SELECT * FROM orders WHERE id = ? LIMIT 1 FOR UPDATE`,
      [orderId]
    );
    const rawOrder = /** @type {Record<string, any>[]} */ (orderRaw)?.[0];
    if (!rawOrder) {
      await conn.rollback();
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    /** @type {OrderRow} */
    const order = rawOrder;

    for (const product of editProducts) {
      const {
        updateInventory,
        addDuringEdit,
        quantity,
        id,
        price,
        manageVariants,
        trackInventory,
        variantTrackInventory,
      } = product;

      const qty = Number(quantity ?? 0);
      if (qty < 0) {
        await conn.rollback();
        return NextResponse.json({ message: "Quantity cannot be negative" }, { status: 400 });
      }

      if (addDuringEdit) {
        if (product.requiresSerialKeys && product.serialKey) {
          const serialKeyId = product.serialKey.id ?? product.serialKey._id;
          await conn.query(
            `UPDATE product_serial_keys
             SET isAssigned = 1, assignedAt = NOW(), assignedTo = ?
             WHERE id = ? AND product_id = ?`,
            [String(order.orderNumber), serialKeyId, id]
          );
          order.products.push({ ...product });
          continue;
        }

        if (manageVariants) {
          const [vRaw] = await conn.query(
            `SELECT id, inventory FROM product_variants WHERE id = ? LIMIT 1`,
            [id]
          );
          const variant = /** @type {any[]} */ (vRaw)?.[0];
          if (!variant) {
            await conn.rollback();
            return NextResponse.json({ message: "Product variant not found" }, { status: 404 });
          }

          if (trackInventory && updateInventory) {
            if (Number(variant.inventory) < qty) {
              await conn.rollback();
              return NextResponse.json(
                { message: `Insufficient inventory. Available: ${variant.inventory}, Requested: ${qty}` },
                { status: 400 }
              );
            }
            await conn.query(
              `UPDATE product_variants SET inventory = inventory - ? WHERE id = ?`,
              [qty, id]
            );
          }
        } else {
          const [pRaw] = await conn.query(
            `SELECT id, inventory FROM products WHERE id = ? LIMIT 1`,
            [id]
          );
          const productInDB = /** @type {any[]} */ (pRaw)?.[0];
          if (!productInDB) {
            await conn.rollback();
            return NextResponse.json({ message: "Product not found" }, { status: 404 });
          }

          if (updateInventory) {
            if (Number(productInDB.inventory) < qty) {
              await conn.rollback();
              return NextResponse.json(
                { message: `Insufficient inventory. Available: ${productInDB.inventory}, Requested: ${qty}` },
                { status: 400 }
              );
            }
            await conn.query(
              `UPDATE products SET inventory = inventory - ? WHERE id = ?`,
              [qty, id]
            );
          }
        }

        if (qty > 0) {
          order.products.push({ ...product });
        }
      }

      const idx = order.products.findIndex((p) => p.id === id);
      if (idx === -1) continue;

      const existing = order.products[idx];
      if (existing.requiresSerialKeys) {
        order.products[idx] = { ...existing, price };
        continue;
      }

      const originalQuantity = Number(existing.quantity ?? 0);
      const quantityDifference = qty - originalQuantity;

      existing.quantity = qty;
      existing.price = price;

      if (qty === 0) {
        order.products.splice(idx, 1);
      }

      if (manageVariants) {
        const [vRaw] = await conn.query(
          `SELECT id, inventory FROM product_variants WHERE id = ? LIMIT 1`,
          [id]
        );
        const variant = /** @type {any[]} */ (vRaw)?.[0];
        if (!variant) continue;

        if (variantTrackInventory && updateInventory) {
          if (quantityDifference > 0 && Number(variant.inventory) < quantityDifference) {
            await conn.rollback();
            return NextResponse.json(
              { message: `Insufficient inventory. Available: ${variant.inventory}, Requested: ${quantityDifference}` },
              { status: 400 }
            );
          }
          await conn.query(
            `UPDATE product_variants SET inventory = inventory - ? WHERE id = ?`,
            [quantityDifference, id]
          );
        }
      } else {
        const [pRaw] = await conn.query(
          `SELECT id, inventory FROM products WHERE id = ? LIMIT 1`,
          [id]
        );
        const productInDB = /** @type {any[]} */ (pRaw)?.[0];
        if (!productInDB) continue;

        if (updateInventory) {
          if (quantityDifference > 0 && Number(productInDB.inventory) < quantityDifference) {
            await conn.rollback();
            return NextResponse.json(
              { message: `Insufficient inventory. Available: ${productInDB.inventory}, Requested: ${quantityDifference}` },
              { status: 400 }
            );
          }
          await conn.query(
            `UPDATE products SET inventory = inventory - ? WHERE id = ?`,
            [quantityDifference, id]
          );
        }
      }
    }

    const activityEntry = {
      title: `Order was edited by ${username}`,
      status: "edit",
      description: [],
      createdAt: new Date().toISOString(),
    };

    if (reasonForEditing !== "") {
      activityEntry.description.push({
        title: "Reason",
        description: reasonForEditing,
      });
    }

    order.orderActivity.push(activityEntry);
    order.total = Number(newTotal ?? order.total ?? 0);

    await conn.query(
      `UPDATE orders
       SET total = ?, products = ?, orderActivity = ?
       WHERE id = ?`,
      [
        order.total,
        JSON.stringify(order.products),
        JSON.stringify(order.orderActivity),
        order._id,
      ]
    );

    await conn.query(
      `INSERT INTO audit_logs (title, page, username)
       VALUES (?, ?, ?)`,
      [`Order #${order.orderNumber} is edited`, "Orders", username]
    );

    await conn.commit();

    return NextResponse.json(
      { message: "Order updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    await conn.rollback();
    console.error("Error updating order:", error);
    return NextResponse.json(
      { message: "Error updating order", error: error?.message ?? String(error) },
      { status: 500 }
    );
  } finally {
    conn.release();
  }
}
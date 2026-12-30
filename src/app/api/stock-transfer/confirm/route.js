import db from "@/lib/db";
/** @typedef {import("@/mysql_types/stocktransfer").StockTransferRow} StockTransferRow */
/** @typedef {import("@/mysql_types/product").ProductRow} ProductRow */

export async function POST(req) {
  try {
    const { item, productId, stockTransferId, transferFrom, transferTo } = await req.json();

    // Fetch stock transfer
    const [stockTransferRows] = await db.execute(
      `SELECT * FROM stocktransfer WHERE id = ?`,
      [stockTransferId]
    );
    const stockTransfer = stockTransferRows[0];
    if (!stockTransfer) {
      return new Response(JSON.stringify({ message: "Stock transfer not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (stockTransfer.confirmed) {
      return new Response(JSON.stringify({ message: "This stock transfer has already been confirmed" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Helper to calculate total quantity
    const transferQuantity = transferTo.reduce((acc, item) => acc + item.quantity, 0);

    if (item.manageVariants) {
      // Variant case
      // Find product id by variant id
      const [variantRows] = await db.execute(
        `SELECT product_id FROM product_variants WHERE id = ?`,
        [productId]
      );
      if (variantRows.length === 0) {
        return new Response(JSON.stringify({ message: "Product not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      const productIdFromDB = variantRows[0].product_id;

      // Current inventory for transferFrom warehouse
      const [currentRows] = await db.execute(
        `SELECT inventory FROM product_warehouse_inventory WHERE product_id = ? AND warehouse_code = ?`,
        [productIdFromDB, transferFrom.warehouseCode]
      );
      const currentInventory = currentRows.length ? currentRows[0].inventory : 0;
      if (currentInventory < transferQuantity) {
        return new Response(
          JSON.stringify({
            error: "Insufficient inventory",
            current: currentInventory,
            requested: transferQuantity,
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      // Reduce from transferFrom
      await db.execute(
        `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE product_id = ? AND warehouse_code = ?`,
        [transferQuantity, productIdFromDB, transferFrom.warehouseCode]
      );

      // Increase to each transferTo warehouse
      for (const wh of transferTo) {
        // Upsert inventory row
        await db.execute(
          `INSERT INTO product_warehouse_inventory (product_id, warehouse_code, inventory) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE inventory = inventory + ?`,
          [productIdFromDB, wh.warehouseCode, wh.quantity, wh.quantity]
        );
      }
    } else {
      // Non-variant case
      // Find product
      const [productRows] = await db.execute(`SELECT * FROM products WHERE id = ?`, [productId]);
      if (productRows.length === 0) {
        return new Response(JSON.stringify({ message: "Product not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const [currentRows] = await db.execute(
        `SELECT inventory FROM product_warehouse_inventory WHERE product_id = ? AND warehouse_code = ?`,
        [productId, transferFrom.warehouseCode]
      );
      const currentInventory = currentRows.length ? currentRows[0].inventory : 0;
      if (currentInventory < transferQuantity) {
        return new Response(
          JSON.stringify({
            error: "Insufficient inventory",
            current: currentInventory,
            requested: transferQuantity,
          }),
          {
            status: 400,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      // Reduce from transferFrom
      await db.execute(
        `UPDATE product_warehouse_inventory SET inventory = inventory - ? WHERE product_id = ? AND warehouse_code = ?`,
        [transferQuantity, productId, transferFrom.warehouseCode]
      );

      // Increase to each transferTo warehouse
      for (const wh of transferTo) {
        await db.execute(
          `INSERT INTO product_warehouse_inventory (product_id, warehouse_code, inventory) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE inventory = inventory + ?`,
          [productId, wh.warehouseCode, wh.quantity, wh.quantity]
        );
      }
    }

    // Update stock transfer record
    await db.execute(
      `UPDATE stocktransfer SET transfer_from = ?, transfer_to = ?, confirmed = 1 WHERE id = ?`,
      [JSON.stringify(transferFrom), JSON.stringify(transferTo), stockTransferId]
    );

    return new Response(JSON.stringify({ message: "Confirmed stock transfer" }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ message: "Failed to confirm stock transfer", error: err.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

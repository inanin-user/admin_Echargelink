import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
/**
 * @typedef {import("@/mysql_types/inventoryInOut").InventoryInOutRow} InventoryInOutRow
 */

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    // Fetch all inventory logs, sort by date in descending order
    const [logs] = await db.query(
      `SELECT * FROM inventory_in_out ORDER BY date DESC LIMIT 100`,
    );

    // Enhance logs with SKU information from products
    const enhancedLogs = await Promise.all(
      logs.map(async (log) => {
        const [product] = await db.query(
          `SELECT sku FROM products WHERE id = ? LIMIT 1`,
          [log.product_id],
        );
        return {
          ...log,
          sku: product?.sku || 'N/A',
        };
      }),
    );

    return NextResponse.json(enhancedLogs);
  } catch (error) {
    console.error("Error fetching inventory logs:", error);
    return NextResponse.json(
      { message: "Failed to fetch inventory logs" },
      { status: 500 },
    );
  }
}

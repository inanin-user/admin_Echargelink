import db from "@/lib/db";
import { toClient } from "@/lib/mongoCompat";

/** @typedef {import("@/mysql_types/warehouses").Warehouse} Warehouse */

/**
 * Retrieves all warehouses from the database.
 * @returns {Promise<Warehouse[]>}
 */
export async function createFormattedWarehouse() {
  const [rows] = await db.query("SELECT * FROM warehouses");
  /** @type {Warehouse[]} */
  const warehouses = rows;
  return toClient(warehouses);
}

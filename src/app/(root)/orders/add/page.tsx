import AddOrderComponent from "@/components/orders/add/AddOrderComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { toClient } from "@/lib/mongoCompat";
import type { Client } from "@/mysql_types/clients";

/** @typedef {import("@/mysql_types/clients").Client} Client */

const page = async () => {
  const currentUser = await getCurrentUser();
  const [rows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (rows)[0]
  );
  const clientData = client ? toClient(client) : undefined;
  return (
    <AddOrderComponent useWarehouseInventory={clientData?.useWarehouseInventory ?? false} />
  );
};

export default page;
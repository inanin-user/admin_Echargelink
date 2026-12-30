import WarehouseComponent from "@/components/warehouse/WarehouseComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { BackendUser } from "@/types/accounts";
import { Client } from "@/mysql_types/clients";

/** @typedef {import("@/mysql_types/clients").Client} Client */

const page = async () => {
  const currentUser: BackendUser = await getCurrentUser();
  const clientRows = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    ["Alalba"]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <WarehouseComponent useWarehouseInventory={client?.useWarehouseInventory} />
    </div>
  );
};

export default page;

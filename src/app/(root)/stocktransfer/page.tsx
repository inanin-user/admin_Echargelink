import StockTransferComponent from "@/components/stocktransfer/StockTransferComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { type Client } from "@/mysql_types/clients";
import React from "react";
import { IoWarningOutline } from "react-icons/io5";

/** @typedef {import("@/mysql_types/clients").Client} Client */

const page = async () => {
  const currentUser = await getCurrentUser();
  const [clientRows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );
  if (!client) {
    return <div>Client not found</div>;
  }
  return client.useWarehouseInventory ? (
    <StockTransferComponent
      useWarehouseInventory={client.useWarehouseInventory}
    />
  ) : (
    <div className="flex items-center flex-col justify-center h-[calc(100vh)] gap-10">
      <IoWarningOutline className="text-[200px]" />
      <p className="text-3xl">To use stock transfer function, please enable warehouse inventory</p>
    </div>
  );
};

export default page;

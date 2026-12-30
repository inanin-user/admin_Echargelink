import AddQuotationComponent from "@/components/quotations/add/AddQuotationComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { Client } from "@/mysql_types/clients";
import React from "react";

/**
 * @typedef {import("@/mysql_types/clients").Client} Client
 */

const page = async () => {
  const currentUser = await getCurrentUser();
  const [rows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (rows)[0]
  );

  return (
    <AddQuotationComponent useWarehouseInventory={client?.useWarehouseInventory} />
  );
};

export default page;

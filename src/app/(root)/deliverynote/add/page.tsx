import AddDeliveryNoteComponent from "@/components/deliveryNote/add/AddDeliveryNoteComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import type { Client } from "@/mysql_types/clients";
import React from "react";

/** @typedef {import("@/mysql_types/clients").Client} Client */

const page = async () => {
  const currentUser = await getCurrentUser();

  // Fetch client record
  const [rows] = await db.query(
    "SELECT useWarehouseInventory FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (rows)[0]
  );
  const useWarehouseInventory = client?.useWarehouseInventory ?? false;

  return (
    <AddDeliveryNoteComponent useWarehouseInventory={useWarehouseInventory} />
  );
};

export default page;

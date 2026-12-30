import db from "@/lib/db";
import { redirect } from "next/navigation";
import React from "react";
import { objectIdHexRegex } from "@/lib/regex";
import { getCurrentUser } from "@/lib/getCurrentUser";
import { toClient } from "@/lib/mongoCompat";
import { Client } from "@/mysql_types/clients";
import { DeliveryNote } from "@/mysql_types/deliveryNote";
import DeliveryDetailComponent from "@/components/deliveryNote/deliveryNoteDetail/DeliveryDetailComponent";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

/** @typedef {import("@/mysql_types/deliveryNote").DeliveryNote} DeliveryNoteType */

interface Params {
  deliveryId: string;
}

const page = async ({ params }: { params: Params }) => {
  const isValidId = typeof params.deliveryId === "string" && objectIdHexRegex.test(params.deliveryId);
  if (!isValidId) {
    redirect("/deliverynote");
  }

  const [deliveryRows] = await db.query("SELECT * FROM delivery_notes WHERE id = ? LIMIT 1", [params.deliveryId]);
  const deliveryNote = /** @type {DeliveryNoteType | undefined} */ (
    /** @type {DeliveryNote[]} */ (deliveryRows)[0]
  );

  if (!deliveryNote) {
    redirect("/deliverynote");
  }

  const currentUser = await getCurrentUser();
  const [clientRows] = await db.query("SELECT * FROM clients WHERE name = ? LIMIT 1", [currentUser.client]);
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );

  return (
    <DeliveryDetailComponent
      deliveryNote={toClient(deliveryNote)}
      useWarehouseInventory={client?.useWarehouseInventory ?? false}
    />
  );
};

export default page;

import EditProductComponent from "@/components/Product/editProduct/EditProductComponent";
import { createFormattedWarehouse } from "@/lib/createFormattedWarehouse";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { use } from "react";

/** @typedef {import("@/mysql_types/clients").Client} Client */

interface EditProductPageProps {
  params: { id: string };
}

const page = async ({ params }: EditProductPageProps) => {
  const currentUser = await getCurrentUser();

  const [rows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    ["Alalba"]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (rows)[0]
  );

  const formattedWarehouses = await createFormattedWarehouse();
  return (
    <EditProductComponent
      productId={params.id}
      useWarehouseInventory={client?.useWarehouseInventory ?? false}
      formattedWarehouses={formattedWarehouses}
    />
  );
};

export default page;

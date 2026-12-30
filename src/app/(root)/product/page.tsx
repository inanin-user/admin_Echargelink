import ProductList from "@/components/Product/ProductList";
import SectionComponent from "@/components/SectionComponent";
import db from "@/lib/db";
import type { Client } from "@/mysql_types/clients";
import { toClient } from "@/lib/mongoCompat";

const Page = async () => {
  // const currentUser = await getCurrentUser();

  const [rows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    ["Alalba"]
  );
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (rows)[0]
  );

  return (
    <SectionComponent>
      <ProductList useWarehouseInventory={client?.useWarehouseInventory} />
    </SectionComponent>
  );
};

export default Page;

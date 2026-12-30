import EditOrderComponent from "@/components/orders/edit/EditOrderComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { redirect } from "next/navigation";
import { objectIdHexRegex } from "@/lib/toClient";
import { toClient } from "@/lib/toClient";
import type { Client } from "@/mysql_types/clients";
import type { OrderRow } from "@/mysql_types/orders";
import type { Product } from "@/mysql_types/products";
import type { Variant } from "@/mysql_types/products";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface Params {
  orderId: string;
}

const page = async ({ params }: { params: Params }) => {
  const isValidId = typeof params.orderId === "string" && objectIdHexRegex.test(params.orderId);
  if (!isValidId) {
    redirect("/orders");
  }

  const currentUser = await getCurrentUser();
  const [clientRows] = await db.query("SELECT * FROM clients WHERE name = ? LIMIT 1", [currentUser.client]);
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );
  if (!client) {
    redirect("/orders");
  }

  const [orderRows] = await db.query("SELECT * FROM orders WHERE id = ? LIMIT 1", [params.orderId]);
  const order = /** @type {OrderRow | undefined} */ (
    /** @type {OrderRow[]} */ (orderRows)[0]
  );
  if (!order) {
    redirect("/orders");
  }

  const plainOrder = toClient(order);

  const updatedProducts = await Promise.all(
    plainOrder.products.map(async (product) => {
      if (product.itemType === "product") {
        const [variantRows] = await db.query(
          "SELECT * FROM product_variants WHERE id = ? LIMIT 1",
          [product.id]
        );
        const variant = /** @type {Variant | undefined} */ (
          /** @type {Variant[]} */ (variantRows)[0]
        );
        if (variant) {
          const [parentRows] = await db.query(
            "SELECT * FROM products WHERE id = ? LIMIT 1",
            [variant.product_id]
          );
          const parent = /** @type {Product | undefined} */ (
            /** @type {Product[]} */ (parentRows)[0]
          );
          return {
            ...product,
            manageVariants: true,
            trackInventory: Boolean(parent?.variant_track_inventory),
            warehouseInventory: client.useWarehouseInventory
              ? toClient(variant.warehouse_inventory)
              : undefined,
            inventory: variant.inventory,
          };
        }
        if (objectIdHexRegex.test(product.id)) {
          const [standaloneRows] = await db.query(
            "SELECT * FROM products WHERE id = ? LIMIT 1",
            [product.id]
          );
          const standalone = /** @type {Product | undefined} */ (
            /** @type {Product[]} */ (standaloneRows)[0]
          );
          if (standalone) {
            return {
              ...product,
              manageVariants: false,
              trackInventory: Boolean(standalone.track_inventory),
              warehouseInventory: client.useWarehouseInventory
                ? toClient(standalone.warehouse_inventory)
                : undefined,
              inventory: standalone.inventory,
            };
          }
        }
      }
      return product;
    })
  );

  const updatedOrder = {
    ...plainOrder,
    products: updatedProducts,
  };

  return (
    <EditOrderComponent
      order={updatedOrder}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;

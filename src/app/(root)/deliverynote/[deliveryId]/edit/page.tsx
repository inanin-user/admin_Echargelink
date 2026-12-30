import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { redirect } from "next/navigation";
import { toClient } from "@/lib/mongoCompat";
import EditDeliveryNoteComponent from "@/components/deliveryNote/edit/EditDeliveryNoteComponent";
import type { IProduct } from "../../../../../../types/orders";
import type { ProductVariantsItem } from "../../../../../../types/addProductComponent";
import type { Client } from "@/mysql_types/clients";
import type { DeliveryNote } from "@/mysql_types/deliveryNote";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

interface Params {
  deliveryId: string;
}

const objectIdHexRegex = /^[0-9a-f]{24}$/i;

const page = async ({ params }: { params: Params }) => {
  const { deliveryId } = params;
  if (!objectIdHexRegex.test(deliveryId)) {
    redirect("/orders");
  }

  const currentUser = await getCurrentUser();
  const clientResult = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const [clientRows] = clientResult;
  const client = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );
  if (!client) {
    redirect("/deliverynote");
  }

  const deliveryNoteResult = await db.query(
    "SELECT * FROM delivery_notes WHERE id = ? LIMIT 1",
    [deliveryId]
  );
  const [noteRows] = deliveryNoteResult;
  const deliveryNote = /** @type {DeliveryNote | undefined} */ (
    /** @type {DeliveryNote[]} */ (noteRows)[0]
  );
  if (!deliveryNote) {
    redirect("/deliverynote");
  }

  const plainDeliveryNote = deliveryNote;

  const updatedProducts = await Promise.all(
    plainDeliveryNote.products.map(async (product: IProduct) => {
      if (product.itemType === "product") {
        const variantRes = await db.query(
          "SELECT * FROM product_variants WHERE id = ?",
          [product.id]
        );
        const [variantRows] = variantRes;
        const variant = variantRows[0];
        if (variant) {
          return {
            ...product,
            manageVariants: true,
            trackInventory: variant.variant_track_inventory, // TODO: verify column
            warehouseInventory: client.useWarehouseInventory
              ? variant.warehouse_inventory
              : undefined,
            inventory: variant.inventory,
          };
        }
        const productRes = await db.query(
          "SELECT * FROM products WHERE id = ?",
          [product.id]
        );
        const [productRows] = productRes;
        const prod = productRows[0];
        if (prod) {
          return {
            ...product,
            manageVariants: false,
            trackInventory: prod.track_inventory,
            warehouseInventory: client.useWarehouseInventory
              ? prod.warehouse_inventory
              : undefined,
            inventory: prod.inventory,
          };
        }
      }
      return product;
    })
  );

  const updatedDeliveryNote = {
    ...plainDeliveryNote,
    products: updatedProducts,
  };

  return (
    <EditDeliveryNoteComponent
      deliveryNote={toClient(updatedDeliveryNote)}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;
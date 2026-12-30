import EditQuotationComponent from "@/components/quotations/edit/EditQuotationComponent";
import { getCurrentUser } from "@/lib/getCurrentUser";
import db from "@/lib/db";
import { redirect } from "next/navigation";
import React from "react";
import { IProduct } from "../../../../../types/orders";
import { ProductVariantsItem } from "../../../../../types/addProductComponent";
import { Client } from "@/mysql_types/clients";
import { QuotationRow } from "@/mysql_types/quotations";
import { Product, Variant } from "@/mysql_types/products";
import { toClient } from "@/lib/mongoCompat";

/**
 * @typedef {import("@/mysql_types/clients").Client} Client
 * @typedef {import("@/mysql_types/quotations").QuotationRow} QuotationRow
 * @typedef {import("@/mysql_types/products").Product} Product
 * @typedef {import("@/mysql_types/products").Variant} Variant
 */

const objectIdHexRegex = /^[0-9a-f]{24}$/i;
const isValidId = (id: unknown) => typeof id === "string" && objectIdHexRegex.test(id);

const page = async ({ params }: { params: { quotationId: string } }) => {
  if (!isValidId(params.quotationId)) {
    redirect("/quotations");
  }

  const [quotationRows] = await db.query(
    "SELECT * FROM quotations WHERE id = ? LIMIT 1",
    [params.quotationId]
  );
  const quotation: QuotationRow | undefined = /** @type {QuotationRow | undefined} */ (
    /** @type {QuotationRow[]} */ (quotationRows)[0]
  );

  if (!quotation || quotation.status === "accepted") {
    redirect("/quotations");
  }

  const currentUser = await getCurrentUser();

  const [clientRows] = await db.query(
    "SELECT * FROM clients WHERE name = ? LIMIT 1",
    [currentUser.client]
  );
  const client: Client | undefined = /** @type {Client | undefined} */ (
    /** @type {Client[]} */ (clientRows)[0]
  );

  if (!client) {
    redirect("/quotations");
  }

  const plainQuotation = /** @type {any} */ (JSON.parse(JSON.stringify(quotation)));

  const updatedProducts = await Promise.all(
    plainQuotation.products.map(async (product: IProduct) => {
      if (product.itemType === "product") {
        try {
          const [variantRows] = await db.query(
            "SELECT * FROM product_variants WHERE id = ? LIMIT 1",
            [product.id]
          );
          const variant: Variant | undefined = /** @type {Variant | undefined} */ (
            /** @type {Variant[]} */ (variantRows)[0]
          );
          if (variant) {
            const [parentProductRows] = await db.query(
              "SELECT * FROM products WHERE id = ? LIMIT 1",
              [variant.product_id]
            );
            const parentProduct: Product | undefined = /** @type {Product | undefined} */ (
              /** @type {Product[]} */ (parentProductRows)[0]
            );
            if (parentProduct) {
              return {
                ...product,
                manageVariants: true,
                trackInventory: parentProduct.variant_track_inventory,
                warehouseInventory: client.useWarehouseInventory
                  ? JSON.parse(JSON.stringify(variant.warehouse_inventory))
                  : undefined,
                inventory: variant.inventory,
              };
            }
          } else if (isValidId(product.id)) {
            const [productRows] = await db.query(
              "SELECT * FROM products WHERE id = ? LIMIT 1",
              [product.id]
            );
            const standaloneProduct: Product | undefined = /** @type {Product | undefined} */ (
              /** @type {Product[]} */ (productRows)[0]
            );
            if (standaloneProduct) {
              return {
                ...product,
                manageVariants: false,
                trackInventory: standaloneProduct.track_inventory,
                warehouseInventory: client.useWarehouseInventory
                  ? JSON.parse(JSON.stringify(standaloneProduct.warehouse_inventory))
                  : undefined,
                inventory: standaloneProduct.inventory,
              };
            }
          }
        } catch (error) {
          console.error("Error processing product:", error);
          return product;
        }
      }
      return product;
    })
  );

  const updatedQuotation = {
    ...plainQuotation,
    products: updatedProducts,
  };

  const clientSideQuotation = toClient(updatedQuotation);

  return (
    <EditQuotationComponent
      quotation={clientSideQuotation}
      useWarehouseInventory={client.useWarehouseInventory}
    />
  );
};

export default page;

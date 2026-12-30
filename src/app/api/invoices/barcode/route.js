import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/products").ProductRow} ProductRow */
/** @typedef {import("@/mysql_types/product_variants").ProductVariantRow} ProductVariantRow */

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    const { barcode } = await req.json();

    // search for product without variant
    const [productRows] = await db.query(
      `SELECT * FROM products WHERE manage_variants = 0 AND sku = ? AND client = ? LIMIT 1`,
      [barcode, currentUser.client]
    );
    /** @type {ProductRow | undefined} */
    const productWithoutVariants = productRows[0];

    if (productWithoutVariants) {
      return NextResponse.json({
        price: productWithoutVariants.price,
        title: productWithoutVariants.title,
        itemType: "product",
        quantity: 1,
        sku: productWithoutVariants.sku,
        id: productWithoutVariants.id,
        image: productWithoutVariants.images?.[0] ?? "",
        itemInfo: "",
        options: [],
      });
    }

    // search for product with variant
    const [variantRows] = await db.query(
      `SELECT p.*, pv.* FROM products p JOIN product_variants pv ON pv.product_id = p.id WHERE manage_variants = 1 AND p.client = ? AND pv.sku = ? LIMIT 1`,
      [currentUser.client, barcode]
    );
    /** @type {ProductVariantRow | undefined} */
    const productWithVariants = variantRows[0];

    if (productWithVariants) {
      /** @type {any} */
      const productOptions = JSON.parse(productWithVariants.product_options || "[]");
      const matchingVariant = {
        id: productWithVariants.id,
        sku: productWithVariants.sku,
        price: productWithVariants.price,
        variantOptions: JSON.parse(productWithVariants.variant_options || "[]"),
      };

      if (matchingVariant) {
        const options = matchingVariant.variantOptions.map((optionValue, index) => {
          const optionName = productOptions[index]?.optionName ?? "";
          return { optionName, optionValue };
        });

        return NextResponse.json({
          price: matchingVariant.price,
          title: productWithVariants.title,
          itemType: "product",
          quantity: 1,
          id: matchingVariant.id,
          sku: matchingVariant.sku,
          image: productWithVariants.images?.[0] ?? "",
          itemInfo: "",
          options,
        });
      }
    }

    return NextResponse.json(
      { message: "No matching product found" },
      { status: 404 }
    );
  } catch (err) {
    console.error("Error searching for product:", err);
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}

import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

/** @typedef {import("@/mysql_types/product").Product} Product */

export async function GET() {
  try {
    const session = await getSession();
    const currentUserId = session?.user?.id ?? "";
    // Current user is not used in this query, but we keep the call to maintain session handling.
    const [rows] = await db.execute(
      `SELECT
        id AS _id,
        show_in_store,
        store_display_order,
        sort_order,
        images,
        title,
        chinese_title,
        chinese_description,
        description,
        additional_info,
        price,
        on_sale,
        on_sale_price,
        cost_of_good,
        product_options,
        product_variants,
        manage_variants,
        variant_track_inventory,
        in_stock,
        inventory,
        track_inventory,
        sku,
        warehouse_inventory,
        purchased_quantity,
        client,
        serial_keys,
        requires_serial_keys,
        created_at,
        updated_at
      FROM products
      WHERE client = ?
      ORDER BY created_at DESC`,
      ["Alalba"]
    );
    /** @type {Product[]} */
    const products = rows;
    return NextResponse.json({ message: "Fetched Products", products }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Failed to fetch Products", error }, { status: 500 });
  }
}

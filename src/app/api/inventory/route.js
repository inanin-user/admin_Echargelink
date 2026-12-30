import db from '@/lib/db';
import { NextResponse } from 'next/server';

/** @typedef {import('@/mysql_types/products').Product} Product */

export const revalidate = 0;
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET(req) {
  try {
    const [rows] = await db.execute(`SELECT * FROM products WHERE client = ? ORDER BY created_at DESC`, ['Alalba']);
    // Alias columns to match previous API shape
    const products = rows.map(row => ({
      _id: row.id,
      showInStore: row.show_in_store,
      storeDisplayOrder: row.store_display_order,
      sortOrder: row.sort_order,
      images: JSON.parse(row.images ?? '[]'),
      title: row.title,
      chineseTitle: row.chinese_title,
      chineseDescription: row.chinese_description,
      description: row.description,
      additionalInfo: JSON.parse(row.additional_info ?? '[]'),
      price: row.price,
      onSale: !!row.on_sale,
      onSalePrice: row.on_sale_price,
      costOfGood: row.cost_of_good,
      productOptions: JSON.parse(row.product_options ?? '[]'),
      productVariants: JSON.parse(row.product_variants ?? '[]'),
      manageVariants: !!row.manage_variants,
      variantTrackInventory: !!row.variant_track_inventory,
      inStock: !!row.in_stock,
      inventory: row.inventory,
      trackInventory: !!row.track_inventory,
      sku: row.sku,
      warehouseInventory: JSON.parse(row.warehouse_inventory ?? '[]'),
      purchasedQuantity: row.purchased_quantity,
      client: row.client,
      serialKeys: JSON.parse(row.serial_keys ?? '[]'),
      requiresSerialKeys: !!row.requires_serial_keys,
    }));
    return NextResponse.json({ message: 'Fetched inventory', products }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ message: 'Failed to fetch inventory', error: err.message }, { status: 500 });
  }
}

import db from '@/lib/db';

/**
 * @typedef {import('@/mysql_types/product_variants').ProductVariant} ProductVariant
 */

export async function PATCH(req, { params }) {
  const { id } = params;
  const updateData = await req.json();

  const updateFields = [];
  const values = [];

  if (typeof updateData.inventory === 'number') {
    updateFields.push('inventory = ?');
    values.push(updateData.inventory);
  }

  if (typeof updateData.inStock === 'boolean') {
    updateFields.push('in_stock = ?');
    values.push(updateData.inStock ? 1 : 0);
  }

  if (updateFields.length === 0) {
    return new Response(JSON.stringify({ message: 'No valid fields to update' }), { status: 400 });
  }

  values.push(id);
  const sql = `UPDATE product_variants SET ${updateFields.join(', ')} WHERE id = ?`; // __KEEP_1__
  const [result] = await db.execute(sql, values); // __KEEP_2__

  if (result.affectedRows === 0) {
    return new Response(JSON.stringify({ message: 'Variant not found or no change made' }), { status: 404 });
  }

  return new Response(JSON.stringify({ message: 'Product variant updated successfully', product: updateData }));
}

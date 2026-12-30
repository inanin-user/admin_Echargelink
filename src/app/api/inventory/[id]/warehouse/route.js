import db from '@/lib/db';
import { NextResponse } from 'next/server';
/** @typedef {import('@/mysql_types/products').ProductRow} ProductRow */
/** @typedef {import('@/mysql_types/products').ProductPayload} ProductPayload */

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const updateData = await req.json();
    // Build the update operation for the warehouse_inventory column
    const updateOperation = {};
    if (Object.prototype.hasOwnProperty.call(updateData, 'warehouseInventory')) {
      updateOperation.warehouseInventory = updateData.warehouseInventory;
    }
    if (Object.keys(updateOperation).length === 0) {
      return NextResponse.json({
        message: 'No valid fields to update',
      }, {
        status: 400,
      });
    }
    // Prepare the SQL statement
    const sql = 'UPDATE products SET warehouse_inventory = ? WHERE id = ?';
    const paramsSql = [JSON.stringify(updateOperation.warehouseInventory), Number(id)];
    const result = await db.query(sql, paramsSql);
    if (result.affectedRows === 0) {
      return NextResponse.json({
        message: 'Product not found or no change made',
      }, {
        status: 404,
      });
    }
    return NextResponse.json({
      message: 'Product updated successfully',
    });
  } catch (err) {
    console.error('Error updating product:', err);
    return NextResponse.json({
      message: err.message,
      stack: err.stack,
    }, {
      status: 500,
    });
  }
}

import db from '@/lib/db';
import { NextResponse } from 'next/server';
import { getSession } from '../.././../../lib/session';
/** @typedef {import('@/mysql_types/backendUser').BackendUser} BackendUser */
/** @typedef {import('@/mysql_types/customers').Customer} Customer */
/** @typedef {import('@/mysql_types/suppliers').Supplier} Supplier */
/** @typedef {import('@/mysql_types/prospects').Prospect} Prospect */

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query');

  const session = await getSession();
  const currentUserId = session?.user?.id || '';
  // Fetch current user
  const [currentUserRows] = await db.query(
    'SELECT id, client FROM backend_users WHERE id = ? LIMIT 1',
    [currentUserId]
  );
  const currentUser = currentUserRows[0];

  try {
    const pattern = query ? `.*${query}.*` : '.*';
    const params = [currentUser.client, pattern, pattern, pattern, pattern, pattern, pattern, pattern, pattern];

    const [customers] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, customerImage, created_at, updated_at
       FROM customers
       WHERE client = ? AND (
         email REGEXP ? OR
         JSON_EXTRACT(name, '$.english') REGEXP ? OR
         JSON_EXTRACT(name, '$.chinese') REGEXP ? OR
         phoneNumber REGEXP ?
       )`,
      params
    );

    const [suppliers] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, additionalContact, supplierImage, created_at, updated_at
       FROM suppliers
       WHERE client = ? AND (
         email REGEXP ? OR
         JSON_EXTRACT(name, '$.english') REGEXP ? OR
         JSON_EXTRACT(name, '$.chinese') REGEXP ? OR
         phoneNumber REGEXP ?
       )`,
      params
    );

    const [prospects] = await db.query(
      `SELECT id AS _id, email, name, phoneNumber, address, client, created_at, updated_at
       FROM prospects
       WHERE client = ? AND (
         email REGEXP ? OR
         JSON_EXTRACT(name, '$.english') REGEXP ? OR
         JSON_EXTRACT(name, '$.chinese') REGEXP ? OR
         phoneNumber REGEXP ?
       )`,
      params
    );

    return NextResponse.json({
      message: 'Fetched Users and Customers',
      customers,
      suppliers,
      prospects
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to fetch Users and Customers', error }, { status: 500 });
  }
}

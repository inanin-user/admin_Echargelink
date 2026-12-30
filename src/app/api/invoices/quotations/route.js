import db from '@/lib/db';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/getCurrentUser';

/** @typedef {import('@/mysql_types/quotations').Quotation} Quotation */

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query') || '';
    const likeQuery = `%${query}%`;

    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const sql = `SELECT id AS _id,
      name,
      quotation_number AS quotationNumber,
      email,
      products,
      tax,
      discount,
      total,
      title,
      terms,
      notes,
      appendix,
      status,
      phone_number AS phoneNumber,
      address,
      client,
      valid_date AS validDate,
      additional_contact AS additionalContact,
      created_at,
      updated_at
      FROM quotations
      WHERE client = ?
      AND (
        email LIKE ?
        OR JSON_EXTRACT(name, '$.english') LIKE ?
        OR JSON_EXTRACT(name, '$.chinese') LIKE ?
        OR phone_number LIKE ?
        OR JSON_EXTRACT(address, '$.english') LIKE ?
        OR JSON_EXTRACT(address, '$.chinese') LIKE ?
        OR title LIKE ?
        OR CAST(quotation_number AS CHAR) LIKE ?
      );`;

    const [rows] = await db.query(sql, [
      currentUser.client,
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
      likeQuery,
    ]);

    return NextResponse.json(
      { message: 'Fetched quotations', quotations: rows },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
    });

    return NextResponse.json(
      { message: 'Failed to fetch quotations', error: error.message },
      { status: 500 }
    );
  }
}

import db from '@/lib/db';

/** @typedef {import('@/mysql_types/category').CategoryRow} CategoryRow */

export const revalidate = 0;
export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  try {
    const [rows] = await db.execute('SELECT * FROM categories WHERE client = ?', ['Alalba']);
    const categories = rows.map(row => ({
      _id: row.id,
      categoryName: row.category_name,
      products: row.products,
      categoryImage: row.category_image,
      client: row.client,
      created_at: row.created_at,
      updated_at: row.updated_at
    }));
    return NextResponse.json(
      { message: 'Fetched Categories', categories },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: 'Failed to fetch Categories', error },
      { status: 500 }
    );
  }
}

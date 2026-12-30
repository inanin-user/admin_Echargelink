// app/api/products/images/[filename]/route.js

import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function DELETE(request, { params }) {
  const { filename } = params;
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');

  console.log('Delete route hit:', { filename, productId });

  try {
    if (productId && !filename.includes('temp_')) {
      // For existing products
      const [rows] = await db.query('SELECT images FROM products WHERE id = ?', [productId]);
      if (!rows || rows.length === 0) {
        return NextResponse.json({ message: 'Product not found' }, { status: 404 });
      }
      const images = rows[0].images ? JSON.parse(rows[0].images) : [];
      const updatedImages = images.filter(img => img !== filename);
      if (updatedImages.length === images.length) {
        return NextResponse.json({ message: 'Image not found in product' }, { status: 404 });
      }
      await db.query('UPDATE products SET images = ? WHERE id = ?', [JSON.stringify(updatedImages), productId]);
      console.log('MySQL record updated successfully');
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/products/images/${filename}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.CPANEL_API_KEY}`
      },
      body: JSON.stringify({
        filename,
        isTempFile: filename.includes('temp_')
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('cPanel file deletion failed:', errorData);
      return NextResponse.json({
        message: 'Database updated but file deletion failed',
        error: errorData
      }, { status: 207 });
    }

    return NextResponse.json({ message: 'Image deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting image:', error);
    return NextResponse.json({ message: 'Error deleting image' }, { status: 500 });
  }
}

// app/api/products/images/[filename]/route.js

import { NextResponse } from 'next/server';
import { connectMongoDB } from '@/lib/mongodb';
import Product from '@/models/products';
import path from 'path';

export async function DELETE(
  request,
  { params }
) {
  const { filename } = params;
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');

  console.log('Delete route hit:', { filename, productId });

  try {
    // Step 1: Update MongoDB record locally
    await connectMongoDB();

    if (productId && !filename.includes("temp_")) {
      // For existing products
      const product = await Product.findById(productId);
      if (!product) {
        return NextResponse.json({ message: 'Product not found' }, { status: 404 });
      }

      // Remove the image from the product's images array
      const updatedImages = product.images.filter(img => img !== filename);
      if (updatedImages.length === product.images.length) {
        return NextResponse.json({ message: 'Image not found in product' }, { status: 404 });
      }

      product.images = updatedImages;
      await product.save();
      console.log('MongoDB record updated successfully');
    }

    const response = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/products/images/${filename}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.CPANEL_API_KEY}`
      },
      body: JSON.stringify({
        filename,
        isTempFile: filename.includes("temp_")
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('cPanel file deletion failed:', errorData);
      
      // You may want to decide how to handle this case - whether to return an error
      // or consider the operation partially successful since the DB was updated
      return NextResponse.json({ 
        message: 'Database updated but file deletion failed',
        error: errorData
      }, { status: 207 }); // 207 Multi-Status
    }

    return NextResponse.json({ message: 'Image deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting image:', error);
    return NextResponse.json({ message: 'Error deleting image' }, { status: 500 });
  }
}
import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import InventoryInOut from "../../../../models/inventoryInOut";
import Product from "../../../../models/products";
import { getCurrentUser } from '../../../../lib/getCurrentUser';

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectMongoDB();
    
    // Fetch all inventory logs, sort by date in descending order
    const logs = await InventoryInOut.find({})
      .sort({ date: -1 })
      .limit(100);
    
    // Enhance logs with SKU information from products
    const enhancedLogs = await Promise.all(
      logs.map(async (log) => {
        const logObj = log.toObject();
        const product = await Product.findById(log.productId);
        return {
          ...logObj,
          sku: product?.sku || 'N/A'
        };
      })
    );
    
    return NextResponse.json(enhancedLogs);
  } catch (error) {
    console.error("Error fetching inventory logs:", error);
    return NextResponse.json(
      { message: "Failed to fetch inventory logs" },
      { status: 500 }
    );
  }
} 
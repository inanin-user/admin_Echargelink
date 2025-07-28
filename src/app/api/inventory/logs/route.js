import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import InventoryInOut from "../../../../models/inventoryInOut";
import { getCurrentUser } from '../../../../lib/getCurrentUser';

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectMongoDB();
    
    // Fetch all inventory logs, sort by date in descending order (newest first)
    const logs = await InventoryInOut.find({})
      .sort({ date: -1 })
      .limit(100); // Limit to last 100 records for performance
    
    return NextResponse.json(logs);
  } catch (error) {
    console.error("Error fetching inventory logs:", error);
    return NextResponse.json(
      { message: "Failed to fetch inventory logs" },
      { status: 500 }
    );
  }
} 
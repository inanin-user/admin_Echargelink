import Orders from "../../../models/orders";
import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    await connectMongoDB();
    const orders = await Orders.find({
      client: currentUser.client,
      paymentMethod: "cash",
    }).sort({
      createdAt: -1,
    });

    return NextResponse.json(
      { message: "Fetched Cash Sales", orders },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Cash Sales", error },
      { status: 500 }
    );
  }
}

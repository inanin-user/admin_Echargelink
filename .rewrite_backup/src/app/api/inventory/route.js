import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import Product from "../../../models/products";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(req) {
  await connectMongoDB();

  try {
    const products = await Product.find({ client: "Alalba" }).sort({
      createdAt: -1,
    });
    return NextResponse.json(
      { message: "Fetched inventory", products },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "Failed to fetch inventory", error: err.message },
      { status: 500 }
    );
  }
}

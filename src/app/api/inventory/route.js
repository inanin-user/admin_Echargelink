import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import Product from "../../../models/products";
import { getSession } from "@/lib/session";
import BackendUser from "@/models/BackendUser";

export async function GET(req) {
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const products = await Product.find({ client: currentUser.client }).sort({ createdAt: -1 });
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

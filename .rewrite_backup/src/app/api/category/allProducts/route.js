import Product from "../../../../models/products";
import { connectMongoDB } from "../../../../lib/mongodb";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import BackendUser from "@/models/BackendUser";

export async function GET() {
  try {
    await connectMongoDB();
    const session = await getSession();
    const currentUser = await BackendUser.findById(
      session.user ? session.user.id : ""
    );
    const products = await Product.find({ client: currentUser.client }).select(
      "_id images title"
    );
    console.log(products);

    return NextResponse.json(
      { message: "Fetched Products", products },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Products", error },
      { status: 500 }
    );
  }
}

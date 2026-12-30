import Categories from "../../../models/categories";
import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    await connectMongoDB();
    const categories = await Categories.find({ client: "Alalba" });

    return NextResponse.json(
      { message: "Fetched Categories", categories },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Categories", error },
      { status: 500 }
    );
  }
}

import Categories from "../../../models/categories";
import { connectMongoDB } from "../../../lib/mongodb";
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
    const categories = await Categories.find({ client: currentUser.client });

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

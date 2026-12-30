import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Users from "../../../models/users";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(req) {
  await connectMongoDB();

  try {
    const users = await Users.find({});

    return NextResponse.json(
      { message: "Fetched users", users },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch users", error },
      { status: 500 }
    );
  }
}

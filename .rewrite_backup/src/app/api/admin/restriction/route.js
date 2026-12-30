import { connectMongoDB } from "@/lib/mongodb";
import BackendUser from "../../../../models/BackendUser";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { id, pages } = await req.json();
    await connectMongoDB();

    const account = await BackendUser.findById(id);

    if (!account) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }

    account.restriction = pages;
    await account.save();
    return NextResponse.json({ message: "Restriction updated successfully" });
  } catch (error) {
    console.error(error);
  }
}

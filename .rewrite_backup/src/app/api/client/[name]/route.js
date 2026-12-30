import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Client from "../../../../models/client";

export async function GET(req, { params }) {
  try {
    const { name } = params;
    await connectMongoDB();
    const clients = await Client.findOne({ name });

    return NextResponse.json(
      { message: "Fetched Clients", clients },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Clients", error },
      { status: 500 }
    );
  }
}

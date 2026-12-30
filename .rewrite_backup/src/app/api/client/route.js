import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Client from "../../../models/client";

export async function GET(req) {
  try {
    await connectMongoDB();
    const clients = await Client.find();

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

export async function POST(req) {
  try {
    await connectMongoDB();
    const client = await req.json();

    const findIfNameExist = await Client.find({ name: client.name });

    if (findIfNameExist.length > 0) {
      return NextResponse.json(
        { message: "Client name already exists" },
        { status: 500 }
      );
    }

    if (client.name === "") {
      return NextResponse.json(
        { message: "Client name is required" },
        { status: 400 }
      );
    }

    const newClient = await Client.create({
      ...client,
      useWarehouseInventory: false,
    });
    return NextResponse.json(
      { message: "Client created", client: newClient },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating client:", error);
    return NextResponse.json(
      { message: "Failed to create client", error },
      { status: 500 }
    );
  }
}

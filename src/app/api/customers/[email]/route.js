import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../lib/mongodb";
import Customers from "../../../../models/customers";

export async function GET(req, { params }) {
  const { email } = params;

  try {
    await connectMongoDB();
    const customer = await Customers.find({email: email});

    return NextResponse.json(
      { message: "Fetched Customers", customer },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Customers", error },
      { status: 500 }
    );
  }
}

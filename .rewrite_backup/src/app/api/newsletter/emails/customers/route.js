import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Customer from "../../../../../models/customers";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();

    const customers = await Customer.find(
      { client: currentUser.client },
    );

    const emails = customers.map((customer) => customer.email);

    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

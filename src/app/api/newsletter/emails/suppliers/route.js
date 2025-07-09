import { getCurrentUser } from "../../../../../lib/getCurrentUser";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Supplier from "../../../../../models/suppliers";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    await connectMongoDB();

    const suppliers = await Supplier.find(
      { client: currentUser.client },
    );

    const emails = suppliers.map((supplier) => supplier.email);

    return NextResponse.json(emails);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

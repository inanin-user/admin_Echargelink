import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Prospects from "../../../../../models/prospects";
import Customers from "../../../../../models/customers";
import { getSession } from "../../../../../lib/session";
import BackendUser from "../../../../../models/BackendUser";

export async function POST(req) {
  const { email } = await req.json();
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const prospect = await Prospects.findOne({
      email,
      client: currentUser.client,
    });

    const findIfExist = await Customers.findOne({
      email,
      client: currentUser.client,
    });

    if (findIfExist) {
      return NextResponse.json(
        { message: "Customer email already exists" },
        { status: 409 }
      );
    }

    await Customers.create({
      email,
      client: currentUser.client,
      name: prospect.name,
      phoneNumber: prospect.phoneNumber,
      address: prospect.address,
    });

    return NextResponse.json({ message: "Customer created" }, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { message: "Failed to create customer", error },
      { status: 500 }
    );
  }
}

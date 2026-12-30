import { connectMongoDB } from "../../../../../lib/mongodb";
import Users from "../../../../../models/users";
import Customers from "../../../../../models/customers";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentUser";

export async function POST(request) {
  const { email } = await request.json();

  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    let customer = await Customers.findOne({
      email,
      client: currentUser.client,
    });
    if (!customer) {
      const user = await Users.findOne({ email, client: currentUser.client });
      if (!user) {
        return NextResponse.json(
          { message: "User not found" },
          { status: 404 }
        );
      }
      // Create new customer
      customer = new Customers({
        email: user.email,
        name: {
          english: user.name,
          chinese: "",
        },
        phoneNumber: user.phoneNumber,
        address: {
          english: "",
          chinese: "",
        },
        client: currentUser.client
      });
      await customer.save();
    }

    return NextResponse.json(
      {
        name: {
          english: customer.name.english,
          chinese: customer.name.chinese,
        },
        email: customer.email,
        phoneNumber: customer.phoneNumber,
        address: {
          english: customer.address.english,
          chinese: customer.address.chinese,
        },
        additionalContact: customer.additionalContact,
        client: currentUser.client,
        customerImage: customer.customerImage
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in customer creation:", error);
    return NextResponse.json(
      { message: "Failed to add customer", error },
      { status: 500 }
    );
  }
}

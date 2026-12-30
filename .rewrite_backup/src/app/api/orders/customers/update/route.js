import { getCurrentUser } from "@/lib/getCurrentUser";
import { connectMongoDB } from "../../../../../lib/mongodb";
import Customers from "../../../../../models/customers";
import { NextResponse } from "next/server";

export async function POST(request) {
  const {
    email,
    name,
    phoneNumber,
    address,
    additionalContact,
    customerImage,
  } = await request.json();
  const currentUser = await getCurrentUser();

  try {
    await connectMongoDB();

    if (name.english === "" && name.chinese === "") {
      return NextResponse.json(
        { message: "Name is required" },
        { status: 400 }
      );
    }

    const hasIncompleteContacts = additionalContact.some(
      (contact) => !contact.name || !contact.phoneNumber
    );
    if (hasIncompleteContacts) {
      return NextResponse.json(
        {
          message:
            "Please fill in both name and phone number for all additional contacts",
        },
        { status: 400 }
      );
    }

    // Update the customer information
    const updatedCustomer = await Customers.findOneAndUpdate(
      { email, client: currentUser.client },
      {
        name,
        phoneNumber,
        address,
        additionalContact,
        ...(customerImage ? { customerImage } : {}),
      },
      { new: true } // Return the updated document
    );

    if (!updatedCustomer) {
      return NextResponse.json(
        { message: "Customer not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedCustomer, { status: 200 });
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json(
      { message: "Failed to update customer", error },
      { status: 500 }
    );
  }
}

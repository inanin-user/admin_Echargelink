import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Customers from "../../../models/customers";
import { getSession } from "@/lib/session";
import BackendUser from "@/models/BackendUser";
import path from 'path'

export async function GET(req) {
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const customers = await Customers.find({ client: currentUser.client });

    return NextResponse.json(
      { message: "Fetched Customers", customers },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Customers", error },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await connectMongoDB();
    const { email } = await req.json();
    const customer = await Customers.findOneAndDelete({ email: email });

    if (!customer) {
      return NextResponse.json(
        { message: "No customer found to delete" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    return NextResponse.json(
      { message: "Failed to delete customer", error },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectMongoDB();
    const session = await getSession();
    const currentUser = await BackendUser.findById(
      session.user ? session.user.id : ""
    );
    const user = await req.json();

    const findIfExist = await Customers.find({
      email: user.email,
      client: currentUser.client,
    });
    console.log(findIfExist);

    if (findIfExist.length > 0) {
      return NextResponse.json(
        { message: "Customer already exists" },
        { status: 500 }
      );
    }

    if (user.email === "") {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const hasIncompleteContacts = user.additionalContact.some(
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

    const importUser = {
      name: {
        english: user.name.english,
        chinese: user.name.chinese,
      },
      email: user.email,
      address: {
        english: user.address.english,
        chinese: user.address.chinese,
      },
      phoneNumber: user.phoneNumber,
      additionalContact: user.additionalContact,
      client: currentUser.client,
      customerImage: user.tempImageFileName || null
    };

    const newCustomer = await Customers.create(importUser);
    
    return NextResponse.json(
      { message: "Customer created", customer: newCustomer },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { message: "Failed to create customer", error },
      { status: 500 }
    );
  }
}

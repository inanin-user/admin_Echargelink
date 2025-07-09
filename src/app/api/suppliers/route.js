import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Suppliers from "../../../models/suppliers";
import { getSession } from "../../../lib/session";
import BackendUser from "../../../models/BackendUser";

export async function GET(req) {
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const suppliers = await Suppliers.find({ client: currentUser.client });

    return NextResponse.json(
      { message: "Fetched Suppliers", suppliers },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Suppliers", error },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await connectMongoDB();
    const { email } = await req.json();
    const supplier = await Suppliers.findOneAndDelete({ email: email });

    if (!supplier) {
      return NextResponse.json(
        { message: "No supplier found to delete" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "supplier deleted successfully" });
  } catch (error) {
    console.error("Error deleting supplier:", error);
    return NextResponse.json(
      { message: "Failed to delete supplier", error },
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

    const findIfExist = await Suppliers.find({
      email: user.email,
      client: currentUser.client,
    });
    console.log(findIfExist);

    if (findIfExist.length > 0) {
      return NextResponse.json(
        { message: "Supplier already exists" },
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
      client: currentUser.client,
      additionalContact: user.additionalContact,
    };

    const newSupplier = await Suppliers.create(importUser);
    return NextResponse.json(
      { message: "Supplier created", supplier: newSupplier },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating supplier:", error);
    return NextResponse.json(
      { message: "Failed to create supplier", error },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const {
    email,
    name,
    phoneNumber,
    address,
    additionalContact,
    supplierImage,
  } = await request.json();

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

    // Update the supplier information
    const updatedSupplier = await Suppliers.findOneAndUpdate(
      { email },
      { name, phoneNumber, address, additionalContact, supplierImage },
      { new: true } // Return the updated document
    );

    if (!updatedSupplier) {
      return NextResponse.json(
        { message: "supplier not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedSupplier, { status: 200 });
  } catch (error) {
    console.error("Error updating supplier:", error);
    return NextResponse.json(
      { message: "Failed to update supplier", error },
      { status: 500 }
    );
  }
}

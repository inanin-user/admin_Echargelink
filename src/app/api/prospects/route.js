import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Prospects from "../../../models/prospects";
import { getSession } from "../../../lib/session";
import BackendUser from "../../../models/BackendUser";

export async function GET(req) {
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const prospects = await Prospects.find({ client: currentUser.client });

    return NextResponse.json(
      { message: "Fetched Prospects", prospects },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch Prospects", error },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
    try {
      await connectMongoDB();
      const { email } = await req.json();
      const prospect = await Prospects.findOneAndDelete({ email: email });
  
      if (!prospect) {
        return NextResponse.json(
          { message: "No prospect found to delete" },
          { status: 404 }
        );
      }
  
      return NextResponse.json({ message: "prospect deleted successfully" });
    } catch (error) {
      console.error("Error deleting prospect:", error);
      return NextResponse.json(
        { message: "Failed to delete prospect", error },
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
  
      const findIfExist = await Prospects.find({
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
      };
  
      const newProspect = await Prospects.create(importUser);
      return NextResponse.json(
        { message: "Supplier created", prospect: newProspect },
        { status: 201 }
      );
    } catch (error) {
      console.error("Error creating prospect:", error);
      return NextResponse.json(
        { message: "Failed to create prospect", error },
        { status: 500 }
      );
    }
  }

  export async function PATCH(request) {
    const { email, name, phoneNumber, address } = await request.json();

    try {
        await connectMongoDB();

        if (name.english === "" && name.chinese === "") {
            return NextResponse.json({ message: "Name is required" }, { status: 400 });
        }

        // Update the prospect information
        const updatedProspect = await Prospects.findOneAndUpdate(
            { email }, 
            { name, phoneNumber, address },
            { new: true } // Return the updated document
        );

        if (!updatedProspect) {
            return NextResponse.json({ message: "prospect not found" }, { status: 404 });
        }

        return NextResponse.json(updatedProspect, { status: 200 });
    } catch (error) {
        console.error("Error updating prospect:", error);
        return NextResponse.json({ message: "Failed to update prospect", error }, { status: 500 });
    }
}
  

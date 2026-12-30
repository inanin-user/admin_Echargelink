import { connectMongoDB } from "@/lib/mongodb";
import BackendUser from "../../../../models/BackendUser";
import { NextResponse } from "next/server";

export async function PATCH(req) {
  try {
    await connectMongoDB();
    const { id, action } = await req.json();

    const account = await BackendUser.findById(id);

    if (!account) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }

    if (action === "promote" && account.level === 3) {
      account.level = 2;
      account.restriction = [];
    } else if (action === "promote" && account.level === 2) {
      account.level = 1;
    }

    if (action === "demote" && account.level === 2) {
      account.level = 3;
    } else if (action === "demote" && account.level === 1) {
      account.level = 2;
    }

    await account.save();

    return NextResponse.json(
      { message: "Account updated successfully", account },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Error updating account", error },
      { status: 400 }
    );
  }
}

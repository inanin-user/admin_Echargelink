import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Users from "../../../models/users";
import { getSession } from "../../../lib/session";
import BackendUser from "../../../models/BackendUser";

export async function GET(req) {
  await connectMongoDB();
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );

  try {
    const users = await Users.find({ client: currentUser.client });

    return NextResponse.json(
      { message: "Fetched users", users },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch users", error },
      { status: 500 }
    );
  }
}

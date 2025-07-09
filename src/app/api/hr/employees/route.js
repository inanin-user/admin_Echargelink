import {connectMongoDB} from "../../../../lib/mongodb";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import Employee from "../../../../models/employee";
import { NextResponse } from "next/server";

export async function GET(req) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();

    const employees = await Employee.find({
      employeeStatus: { $ne: "Former" },
      client: currentUser.client,
    });

    return NextResponse.json(
      { message: "Fetched employees", employees },
      { status: 200 }
    );
    
  } catch (err) {
    console.error(err)
    return NextResponse.json(
      { message: "Failed to fetch employees", error: err.message },
      { status: 500 }
    );
  }
}

import { connectMongoDB } from "../../../../lib/mongodb";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import { NextResponse } from "next/server";
import Employee from "../../../../models/employee";

export async function GET(req) {
    
}

export async function POST(req) {
  try {
    await connectMongoDB();
    const currentUser = await getCurrentUser();
    const data = await req.json();

    const employee = await Employee.create({
      client: currentUser.client,
      ...data,
    });

    if (!employee) {
      return NextResponse.json(
        { message: "Failed to create employee" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Employee created successfully",
        employee,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating employee:", err);
    return NextResponse.json(
      { message: "Failed to create employee", error: err.message },
      { status: 500 }
    );
  }
}

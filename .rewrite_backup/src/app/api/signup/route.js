import { connectMongoDB } from "@/lib/mongodb";
import bcrypt from 'bcryptjs'
import BackendUser from "@/models/BackendUser";
import { NextResponse } from "next/server";

export async function POST(req) {
  const { username, password } = await req.json();

  if (!username || !password) {
    return NextResponse.json(
      { message: "Username and Password are required" },
      { status: 201 }
    );
  }

  try {
    await connectMongoDB();

    const existingUser = await BackendUser.findOne({ username });
    if (existingUser) {
      return NextResponse.json(
        { message: "Username already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await BackendUser.create({ username, password: hashedPassword });

    return NextResponse.json(
      { message: "User signed up successfully" },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: "An error occurred while signing up user", err },
      { status: 500 }
    );
  }
}

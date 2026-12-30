import { connectMongoDB } from "@/lib/mongodb";
import BackendUser from '@/models/BackendUser'
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PATCH(req) {
  try {
    await connectMongoDB();
    const { id, password, confirmPassword } = await req.json();

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match" },
        { status: 400 }
      );
    }

    const account = await BackendUser.findById(id);

    if (!account) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    account.password = hashedPassword;
    await account.save();
    return NextResponse.json(
      { message: "Password changed successfully" },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

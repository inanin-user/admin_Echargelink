import { connectMongoDB } from "@/lib/mongodb";
import BackendUser from '../../../../models/BackendUser'
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PATCH(req) {
  try {
    await connectMongoDB();
    const { id, currentPassword, password, confirmPassword } = await req.json();

    const account = await BackendUser.findById(id);

    if (!account) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }

    // Use bcrypt.compare to verify the current password
    const isMatch = await bcrypt.compare(currentPassword, account.password);
    
    if (!isMatch) {
      return NextResponse.json(
        { message: "Current password is incorrect" },
        { status: 401 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match" },
        { status: 400 }
      );
    }

    if (currentPassword === password) {
      return NextResponse.json(
        { message: "New password cannot be the same as the current password" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    account.password = hashedPassword;
    await account.save();
    return NextResponse.json(
      { message: "Password changed successfully" },
      { status: 200 } // Change to 200 OK
    );
  } catch (error) {
    console.error("Error changing password:", error); // Log the error for debugging
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
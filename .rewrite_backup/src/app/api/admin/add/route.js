import { connectMongoDB } from "../../../../lib/mongodb";
import BackendUser from "@/models/BackendUser";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

const isValidUsername = (username) => {
  const regex = /^[a-z0-9]+$/;
  return regex.test(username);
};

export async function POST(req) {
  try {
    await connectMongoDB();
    const { username, password, confirmPassword, level, client } = await req.json();

    if (!isValidUsername(username)) {
      return NextResponse.json(
        {
          message:
            "Username must be lowercase, without spaces or special characters",
        },
        { status: 401 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await BackendUser.create({
      username,
      password: hashedPassword,
      level,
      restriction: [],
      client
    });

    return NextResponse.json(
      { message: "Account created successfully" },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

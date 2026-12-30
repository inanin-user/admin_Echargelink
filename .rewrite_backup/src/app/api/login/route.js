import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { connectMongoDB } from "@/lib/mongodb";
import bcrypt from "bcryptjs";
import BackendUser from '@/models/BackendUser';

export async function POST(req) {
  try {
    const session = await getSession();
    const { username, password } = await req.json();

    await connectMongoDB();

    const user = await BackendUser.findOne({ username });

    if (user && (await bcrypt.compare(password, user.password))) {
      session.user = { id: user._id.toString(), username: user.username };
      await session.save();
      return NextResponse.json({ loggedIn: true, username: user.username });
    } else {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Error logging in" }, { status: 500 });
  }
}
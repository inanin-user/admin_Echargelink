import { connectMongoDB } from "../../../lib/mongodb";
import { NextResponse } from "next/server";
import Users from "../../../models/users";

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    try {
        await connectMongoDB();

        const user = await Users.findOne({email: email});

        console.log(user)

        return NextResponse.json(
            user,
            { status: 200 }
        );
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch Users", error },
            { status: 500 }
        );
    }
}
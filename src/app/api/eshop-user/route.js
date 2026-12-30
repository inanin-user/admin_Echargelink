import db from "@/lib/db";
import { NextResponse } from "next/server";

/** @typedef {import("@/mysql_types/customers").User} User */

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    try {
        const [rows] = await db.execute(
            `SELECT id AS _id, email, name, password, phoneNumber, client, points, address, additionalContact, image, created_at, updated_at FROM users WHERE email = ?`,
            [email]
        );
        const user = rows[0] ?? null;
        console.log(user);
        return NextResponse.json(user, { status: 200 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch Users", error },
            { status: 500 }
        );
    }
}

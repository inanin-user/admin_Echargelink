import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/users").UserRow} UserRow */

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const email = url.searchParams.get("email");
    if (!email) {
      return NextResponse.json(
        { message: "Email parameter is required" },
        { status: 400 }
      );
    }
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    const exists = rows.length > 0;
    return NextResponse.json({
      exists,
    });
  } catch (error) {
    console.error("Error checking user existence:", error);
    return NextResponse.json(
      { message: "Failed to check user existence", error: error.message },
      { status: 500 }
    );
  }
}

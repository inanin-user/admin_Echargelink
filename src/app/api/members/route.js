import { NextResponse } from "next/server";
import db from "@/lib/db";

/**
 * @typedef {import("@/mysql_types/users").UserRow} UserRow
 */

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(req) {
  try {
    const [rows] = await db.query(`SELECT id AS _id, email, name, password, phone_number AS phoneNumber, client, points, address, additional_contact AS additionalContact, image, created_at AS createdAt, updated_at AS updatedAt FROM users`);
    return NextResponse.json(
      { message: "Fetched users", users: rows },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: "Failed to fetch users", error },
      { status: 500 }
    );
  }
}

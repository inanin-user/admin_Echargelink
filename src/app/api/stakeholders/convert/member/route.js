import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../../../lib/session";

/** @typedef {import("@/mysql_types/stakeholders").StakeholderRow} StakeholderRow */
/** @typedef {import("@/mysql_types/users").UserRow} UserRow */
/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */

export async function POST(req) {
  try {
    const { stakeholderId, password } = await req.json();

    // Get the current user's client
    const session = await getSession();
    const currentUserResult = await db.query(
      "SELECT * FROM backend_users WHERE id = ?",
      [session.user ? session.user.id : ""]
    );
    const currentUser = currentUserResult[0];
    if (!currentUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Find the stakeholder
    const stakeholderResult = await db.query(
      "SELECT * FROM stakeholders WHERE id = ?",
      [stakeholderId]
    );
    const stakeholder = stakeholderResult[0];
    if (!stakeholder) {
      return NextResponse.json({ message: "Stakeholder not found" }, { status: 404 });
    }

    // Check if a user with this email already exists
    const existingUserResult = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [stakeholder.email]
    );
    const existingUser = existingUserResult[0];
    if (existingUser) {
      return NextResponse.json(
        { message: "A user with this email already exists" },
        { status: 409 }
      );
    }

    // Create the new user
    const insertResult = await db.query(
      "INSERT INTO users (email, name, password, phone_number, client, points, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())",
      [
        stakeholder.email,
        stakeholder.name.english,
        password || "member123",
        stakeholder.phoneNumber || "",
        currentUser.client,
        0
      ]
    );
    const newUserId = insertResult.insertId;

    const newUserResult = await db.query(
      "SELECT * FROM users WHERE id = ?",
      [newUserId]
    );
    const newUser = newUserResult[0];

    return NextResponse.json(
      {
        message: "Stakeholder converted to member successfully",
        user: newUser
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error converting stakeholder to member:", error);
    return NextResponse.json(
      { message: "Failed to convert stakeholder to member", error: error.message },
      { status: 500 }
    );
  }
}

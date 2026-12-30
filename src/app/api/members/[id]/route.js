import { NextResponse } from "next/server";
import db from "@/lib/db";
import { getSession } from "../../../../lib/session";

/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */
/** @typedef {import("@/mysql_types/users").UserRow} UserRow */

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const memberData = await req.json();

    // Check if another user already has this phone number
    if (memberData.phoneNumber) {
      const existingUserWithSamePhone = await db.query(
        `SELECT id FROM users WHERE phoneNumber = ? AND id <> ?`,
        [memberData.phoneNumber, id]
      );
      if (existingUserWithSamePhone.length > 0) {
        return NextResponse.json(
          { message: "Phone number already exists for another member" },
          { status: 409 }
        );
      }
    }

    const [updatedMember] = await db.query(
      `UPDATE users SET name = ?, email = ?, phoneNumber = ?, address = JSON_OBJECT('english', ?, 'chinese', ?), additionalContact = JSON_ARRAYAGG(JSON_OBJECT('name', ?, 'phoneNumber', ?)), image = ?, points = ?, client = ? WHERE id = ? RETURNING *`,
      [
        memberData.name,
        memberData.email,
        memberData.phoneNumber,
        memberData.address?.english ?? "",
        memberData.address?.chinese ?? "",
        memberData.additionalContact?.map((c) => c.name).join(","),
        memberData.additionalContact?.map((c) => c.phoneNumber).join(","),
        memberData.image,
        memberData.points,
        memberData.client,
        id
      ]
    );

    if (!updatedMember) {
      return NextResponse.json(
        { message: "Member not found or you don't have permission" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Member updated successfully", user: updatedMember },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating member:", error);
    return NextResponse.json(
      { message: "Failed to update member", error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = params;
    const session = await getSession();
    const currentUser = await db.query(
      `SELECT client FROM backend_users WHERE id = ?`,
      [session.user ? session.user.id : ""]
    );
    const client = currentUser?.client ?? "";

    const [deletedMember] = await db.query(
      `DELETE FROM users WHERE id = ? AND client = ? RETURNING *`,
      [id, client]
    );

    if (!deletedMember) {
      return NextResponse.json(
        { message: "Member not found or you don't have permission" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Member deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting member:", error);
    return NextResponse.json(
      { message: "Failed to delete member", error: error.message },
      { status: 500 }
    );
  }
}

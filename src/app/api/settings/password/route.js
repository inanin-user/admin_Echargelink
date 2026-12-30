import db from "@/lib/db";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

/**
 * @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow
 */

export async function PATCH(req) {
  try {
    const { id, currentPassword, password, confirmPassword } = await req.json();

    // Fetch account
    const [accountRows] = await db.query(
      `SELECT * FROM backend_users WHERE id = ?`,
      [id]
    );
    /** @type {BackendUserRow | undefined} */
    const account = accountRows[0];

    if (!account) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }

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

    await db.query(
      `UPDATE backend_users SET password = ? WHERE id = ?`,
      [hashedPassword, id]
    );

    return NextResponse.json(
      { message: "Password changed successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error changing password:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

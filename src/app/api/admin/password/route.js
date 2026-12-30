import db from "@/lib/db";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/admin").BackendUser} BackendUser */

export async function PATCH(req) {
  try {
    const { id, password, confirmPassword } = await req.json();

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match" },
        { status: 400 }
      );
    }

    const [accountRows] = await db.execute("SELECT * FROM backend_users WHERE id = ?", [id]);
    const account = accountRows[0];

    if (!account) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.execute("UPDATE backend_users SET password = ?, updated_at = NOW() WHERE id = ?", [hashedPassword, id]);
    return NextResponse.json(
      { message: "Password changed successfully" },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

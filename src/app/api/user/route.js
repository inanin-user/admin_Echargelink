import { getSession } from "@/lib/session";
import db from "@/lib/db";
import { NextResponse } from "next/server";
/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */

export async function GET() {
  const session = await getSession();
  if (session && session.user) {
    const [rows] = await db.query(
      `SELECT id, username, password, email, first_name, last_name, level, restriction, client, created_at, updated_at
       FROM backend_users
       WHERE id = ?`,
       [session.user.id]
    );
    const user = /** @type {BackendUserRow | undefined} */ (
      /** @type {BackendUserRow[]} */ (rows)[0]
    );
    if (!user) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(user, {
      headers: { "Cache-Control": "no-store" },
    });
  } else {
    return NextResponse.json({ message: "Not logged in" }, { status: 401 });
  }
}

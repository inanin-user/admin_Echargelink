import db from "@/lib/db";
import { NextResponse } from "next/server";

/**
 * @typedef {import("@/mysql_types/accounts").BackendUser} BackendUser
 */

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { message: "No ids provided" },
        { status: 400 }
      );
    }
    const placeholders = ids.map(() => "?").join(",");
    const sql = `DELETE FROM backend_users WHERE id IN (${placeholders})`;
    const [result] = await db.execute(sql, ids);
    // MySQL driver returns result.affectedRows
    const deletedCount = result.affectedRows || 0;
    if (deletedCount > 0) {
      return NextResponse.json(
        { message: `Successfully deleted ${deletedCount} accounts` },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { message: "No categories were deleted" },
        { status: 404 }
      );
    }
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

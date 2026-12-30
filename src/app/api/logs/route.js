import db from "@/lib/db";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/log").LogRow} LogRow */

export async function GET(req) {
  try {
    const currentUser = await getCurrentUser();
    const logs = await db.query("SELECT *, id AS _id FROM logs WHERE client = ? ORDER BY created_at DESC", [currentUser.client]);
    return NextResponse.json({ message: "Fetched logs", logs }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ message: "Failed to fetch logs", error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { ids } = await req.json();
    const result = await db.query("DELETE FROM logs WHERE id IN (" + ids.map(() => "?").join(",") + ")", ids);
    if (result.affectedRows === 0) {
      return NextResponse.json({ message: "No logs found to delete" }, { status: 404 });
    }
    return NextResponse.json({ message: `${result.affectedRows} log(s) deleted successfully` }, { status: 200 });
  } catch (error) {
    console.error("Error deleting logs:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

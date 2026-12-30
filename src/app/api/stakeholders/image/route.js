import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/stakeholders").StakeholderRow} StakeholderRow */

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const fileName = searchParams.get("fileName");

    if (!fileName) {
      return NextResponse.json({ message: "File name is required" }, { status: 400 });
    }

    // Call the cPanel file handler API to delete the file
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_UPLOAD_URL}/api/stakeholders/image?fileName=${encodeURIComponent(fileName)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`File handler API error: ${response.statusText}`);
      }

      const data = await response.json();
      if (!data.deleted) {
        return NextResponse.json({ message: "File not found" }, { status: 404 });
      }
    } catch (error) {
      console.error("Error calling file handler API:", error);
      return NextResponse.json({ message: "Error deleting file" }, { status: 500 });
    }

    // Update the Stakeholders table to unset image
    try {
      const sql = "UPDATE stakeholders SET image = NULL WHERE image = ?";
      await db.execute(sql, [fileName]);
    } catch (error) {
      console.error("Error updating database:", error);
      return NextResponse.json({ message: "Error updating database" }, { status: 500 });
    }

    return NextResponse.json({ message: "File deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("Error in delete route:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

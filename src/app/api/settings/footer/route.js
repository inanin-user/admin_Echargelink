import db from "@/lib/db";
import { NextResponse } from "next/server";

/**
 * @typedef {import("@/mysql_types/settings").SettingsRow} SettingsRow
 */

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// GET /api/settings/footer
export async function GET() {
  try {
    const [rows] = await db.execute(`SELECT id, footer_columns AS footerColumns FROM settings LIMIT 1`);
    const settings = rows[0];
    console.log(settings);

    if (!settings) {
      return NextResponse.json({ footerColumns: [] }, { status: 404 });
    }

    return NextResponse.json({ footerColumns: settings.footerColumns || [] });
  } catch (error) {
    console.error("Error fetching footer settings:", error);
    return NextResponse.json(
      { error: "Error fetching footer settings" },
      { status: 500 }
    );
  }
}

// PUT /api/settings/footer
export async function PUT(request) {
  try {
    const { footerColumns } = await request.json();

    // Check if settings row exists
    const [rows] = await db.execute(`SELECT id FROM settings LIMIT 1`);
    const existing = rows[0];

    if (!existing) {
      // Create new settings
      await db.execute(`INSERT INTO settings (footer_columns, created_at, updated_at) VALUES (?, NOW(), NOW())`, [JSON.stringify(footerColumns)]);
      return NextResponse.json({ success: true, footerColumns });
    }

    // Update existing settings
    await db.execute(`UPDATE settings SET footer_columns = ?, updated_at = NOW() WHERE id = ?`, [JSON.stringify(footerColumns), existing.id]);
    return NextResponse.json({ success: true, footerColumns });
  } catch (error) {
    console.error("Error updating footer settings:", error);
    return NextResponse.json(
      { error: "Error updating footer settings" },
      { status: 500 }
    );
  }
}

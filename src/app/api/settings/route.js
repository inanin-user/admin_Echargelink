import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/settings").Settings} Settings */

export async function GET(req) {
  try {
    const connection = await db.getConnection();
    let [rows] = await connection.query('SELECT * FROM settings LIMIT 1');
    let settings = rows[0];
    if (!settings) {
      // Insert default empty row
      await connection.query('INSERT INTO settings () VALUES ()');
      [rows] = await connection.query('SELECT * FROM settings LIMIT 1');
      settings = rows[0];
    }
    await connection.release();
    return NextResponse.json(settings);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const updatedSettings = await req.json();
    const connection = await db.getConnection();
    let [rows] = await connection.query('SELECT * FROM settings LIMIT 1');
    let settings = rows[0];
    if (!settings) {
      // Insert with provided fields
      const keys = Object.keys(updatedSettings);
      const placeholders = keys.map(() => '?').join(', ');
      const sql = `INSERT INTO settings (${keys.join(', ')}) VALUES (${placeholders})`;
      await connection.query(sql, keys.map(k => updatedSettings[k]));
    } else {
      // Update existing settings
      const keys = Object.keys(updatedSettings);
      const setClause = keys.map(k => `${k} = ?`).join(', ');
      const sql = `UPDATE settings SET ${setClause} WHERE id = ?`;
      await connection.query(sql, [...keys.map(k => updatedSettings[k]), settings.id]);
    }
    // Return updated row
    [rows] = await connection.query('SELECT * FROM settings LIMIT 1');
    settings = rows[0];
    await connection.release();
    return NextResponse.json(
      { message: "Settings updated successfully", settings },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "An error occurred while updating settings" },
      { status: 500 }
    );
  }
}

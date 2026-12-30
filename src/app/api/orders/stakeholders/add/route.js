import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/stakeholders").StakeholderRow} StakeholderRow */

export async function POST(req) {
  try {
    const { email, type = "customer" } = await req.json();
    const session = await req.json(); // placeholder for session retrieval
    // In original code session user id is used to fetch BackendUser to get client.
    // We assume a helper getSession is available; replace with placeholder.
    const getSession = async () => ({ user: { id: "1" } });
    const sessionData = await getSession();
    const currentUserId = sessionData.user ? sessionData.user.id : "";

    // Fetch client from backend_users table
    const [{ client = "" } = {}] = await db.query(
      "SELECT client FROM backend_users WHERE id = ?",
      [currentUserId]
    );

    // Try to find existing stakeholder
    const rows = await db.query(
      "SELECT id AS _id, email, name_english, name_chinese, phone_number, address_english, address_chinese, client, type FROM stakeholders WHERE email = ? AND client = ? AND type = ?",
      [email, client, type]
    );
    let stakeholder;
    if (rows.length) {
      stakeholder = rows[0];
    } else {
      const nameEnglish = email.split("@")[0];
      const nameChinese = "";
      const phoneNumber = "";
      const addressEnglish = "";
      const addressChinese = "";
      const result = await db.execute(
        "INSERT INTO stakeholders (email, name_english, name_chinese, phone_number, address_english, address_chinese, client, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        [email, nameEnglish, nameChinese, phoneNumber, addressEnglish, addressChinese, client, type]
      );
      const insertedId = result.insertId;
      const [row] = await db.query(
        "SELECT id AS _id, email, name_english, name_chinese, phone_number, address_english, address_chinese, client, type FROM stakeholders WHERE id = ?",
        [insertedId]
      );
      stakeholder = row;
    }

    return NextResponse.json(stakeholder);
  } catch (error) {
    console.error("Error handling stakeholder:", error);
    return NextResponse.json(
      { message: "Failed to process stakeholder", error },
      { status: 500 }
    );
  }
}

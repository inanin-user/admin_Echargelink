import { NextResponse } from "next/server";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */
/** @typedef {import("@/mysql_types/stakeholders").StakeholderRow} StakeholderRow */

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");
    const type = searchParams.get("type");

    if (!query) {
      return NextResponse.json({
        users: [],
        stakeholders: [],
      });
    }

    const likeQuery = `%${query}%`;
    const params = [likeQuery, likeQuery, likeQuery, likeQuery];
    let sql = `SELECT id AS _id, email, name_english AS "name.english", name_chinese AS "name.chinese", phone_number AS phoneNumber, address_english AS "address.english", address_chinese AS "address.chinese", client, additional_contact, image, type, created_at, updated_at FROM stakeholders WHERE (name_english LIKE ? OR name_chinese LIKE ? OR email LIKE ? OR phone_number LIKE ?)`;
    if (type) {
      sql += ` AND type = ?`;
      params.push(type);
    }
    sql += ` ORDER BY created_at DESC LIMIT 10`;
    const [stakeholders] = await db.query(sql, params);

    const usersSql = `SELECT id AS _id, name, email FROM backend_users WHERE (name LIKE ? OR email LIKE ?) LIMIT 10`;
    const [users] = await db.query(usersSql, [likeQuery, likeQuery]);

    const formattedUsers = users.map((user) => ({
      name: user.name,
      email: user.email,
      _id: user._id,
    }));

    return NextResponse.json({
      users: formattedUsers,
      stakeholders,
    });
  } catch (error) {
    console.error("Error searching stakeholders:", error);
    return NextResponse.json(
      { message: "Error searching stakeholders", error: error.message },
      { status: 500 }
    );
  }
}

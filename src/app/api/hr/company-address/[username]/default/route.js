import db from "@/lib/db";
import { getCurrentUser } from "../../../../../../lib/getCurrentUser";
/**
 * @typedef {import("@/mysql_types/companyAddress").CompanyAddressRow} CompanyAddressRow
 * @typedef {import("@/mysql_types/companyAddress").CompanyAddressPayload} CompanyAddressPayload
 */

export const GET = async (req, { params }) => {
  try {
    const { username } = params;
    const currentUser = await getCurrentUser();

    const [rows] = await db.query(
      `SELECT id AS _id, username, title, address, \`default\` AS \`default\`, client, created_at, updated_at FROM hr_companyaddress WHERE username = ? AND \`default\` = 1 AND client = ? LIMIT 1`,
      [username, currentUser.client]
    );
    const defaultAddress = rows[0];

    if (!defaultAddress) {
      return new Response(JSON.stringify({ message: "No default address found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(defaultAddress), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching default address:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to fetch default address",
        details: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const PATCH = async (request) => {
  try {
    const { id, username } = await request.json();
    const currentUser = await getCurrentUser();

    const [previousRows] = await db.query(
      `SELECT id FROM hr_companyaddress WHERE username = ? AND \`default\` = 1 AND client = ? LIMIT 1`,
      [username, currentUser.client]
    );
    const previousDefaultAddress = previousRows[0];

    if (previousDefaultAddress) {
      await db.query(`UPDATE hr_companyaddress SET \`default\` = 0 WHERE id = ?`, [previousDefaultAddress.id]);
    }

    const [updatedRows] = await db.query(
      `UPDATE hr_companyaddress SET \`default\` = 1 WHERE id = ? RETURNING id, username, title, address, \`default\` AS \`default\`, client, created_at, updated_at`,
      [id]
    );
    const updatedAddress = updatedRows[0];

    return new Response(JSON.stringify(updatedAddress), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error updating default address:", error);
    return new Response(
      JSON.stringify({ error: "Failed to update default address" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
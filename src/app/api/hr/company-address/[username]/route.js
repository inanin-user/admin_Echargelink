import db from '@/lib/db';

/** @typedef {import('@/mysql_types/companyAddress').CompanyAddressRow} CompanyAddressRow */
/** @typedef {import('@/mysql_types/companyAddress').CompanyAddressPayload} CompanyAddressPayload */

export const GET = async (request, { params }) => {
  if (!params || !params.username) {
    return new Response(JSON.stringify({ error: "Username is missing" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const username = params.username;
  const currentUser = await getCurrentUser();
  try {
    const rows = await db.query(
      `SELECT id, username, title, address, \`default\` AS \`default\`, client, created_at, updated_at
       FROM hr_companyaddress
       WHERE username = ? AND client = ?`,
      [username, currentUser.client]
    );
    return new Response(JSON.stringify(rows), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Failed to fetch company address:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to fetch company address",
        details: error.message,
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const POST = async (request) => {
  try {
    const { title, address, username, default: isDefault } = await request.json();
    const currentUser = await getCurrentUser();
    const [result] = await db.execute(
      `INSERT INTO hr_companyaddress (title, address, username, \`default\`, client, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      [title, address, username, isDefault, currentUser.client]
    );
    const insertedId = result.insertId;
    const [rows] = await db.execute(`SELECT * FROM hr_companyaddress WHERE id = ?`, [insertedId]);
    return new Response(JSON.stringify(rows[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Failed to create company address:", error);
    return new Response(
      JSON.stringify({ error: "Failed to create company address" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const PATCH = async (request) => {
  try {
    const { id, title, address } = await request.json();
    const [result] = await db.execute(
      `UPDATE hr_companyaddress SET title = ?, address = ?, updated_at = NOW() WHERE id = ?`,
      [title, address, id]
    );
    if (result.affectedRows === 0) {
      return new Response("Company address not found", { status: 404 });
    }
    return new Response("Successfully updated the company address", { status: 200 });
  } catch (error) {
    return new Response("Failed to update company address", { status: 500 });
  }
};

export const DELETE = async (request) => {
  try {
    const { id } = await request.json();
    const [result] = await db.execute(`DELETE FROM hr_companyaddress WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      return new Response("Company address not found", { status: 404 });
    }
    return new Response("Company address deleted successfully", { status: 200 });
  } catch (error) {
    return new Response("Failed to delete company address", { status: 500 });
  }
};

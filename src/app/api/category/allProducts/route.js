import db from "@/lib/db";

/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */
/** @typedef {import("@/mysql_types/product").ProductRow} ProductRow */

export async function GET() {
  try {
    const session = await import("@/lib/session").then(m=>m.getSession());
    const userId = session.user ? session.user.id : "";
    const [[currentUser]] = await db.query(`SELECT client FROM backend_users WHERE id = ?`, [userId]);
    const client = currentUser?.client ?? "";
    const [products] = await db.query(`SELECT id AS _id, images, title FROM products WHERE client = ?`, [client]);
    console.log(products);
    return new Response(JSON.stringify({ message: "Fetched Products", products }), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ message: "Failed to fetch Products", error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

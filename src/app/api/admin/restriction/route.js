import db from "@/lib/db";

/** @typedef {import("@/mysql_types/accounts").BackendUser} BackendUser */

export async function POST(req) {
  try {
    const { id, pages } = await req.json();
    const [accountRows] = await db.query('SELECT * FROM backend_users WHERE id = ?', [id]);
    if (accountRows.length === 0) {
      return NextResponse.json({ message: "Account not found" }, { status: 404 });
    }
    const account = accountRows[0];
    await db.execute('UPDATE backend_users SET restriction = ? WHERE id = ?', [JSON.stringify(pages), id]);
    return NextResponse.json({ message: "Restriction updated successfully" });
  } catch (error) {
    console.error(error);
  }
}
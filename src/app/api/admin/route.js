import db from "@/lib/db";
import { getSession } from "@/lib/session";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";

/** @typedef {import("@/mysql_types/admin").BackendUserRow} BackendUserRow */

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET() {
  const session = await getSession();
  const currentUser = await getCurrentUser();

  try {
    const userQuery = 'SELECT * FROM backend_users WHERE id = ?';
    const [user] = await db.execute(userQuery, [session.user.id]);

    let accounts;

    if (user.level === 2) {
      const accountsQuery = 'SELECT * FROM backend_users WHERE level IN (2,3) AND client = ?';
      const [rows] = await db.execute(accountsQuery, [currentUser.client]);
      accounts = rows;
    } else {
      const accountsQuery = 'SELECT * FROM backend_users';
      const [rows] = await db.execute(accountsQuery);
      accounts = rows;
    }

    const sortedData = accounts.sort((a, b) => {
      if (a.username === session.user.username) return -1;
      if (b.username === session.user.username) return 1;
      return 0;
    });

    return NextResponse.json(sortedData, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

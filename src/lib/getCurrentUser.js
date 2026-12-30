import { getSession } from "./session";
import db from "@/lib/db";
import { toClient } from "@/lib/mongoCompat";

/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */

/**
 * @returns {Promise<BackendUserRow | null>}
 */
export async function getCurrentUser() {
  const session = await getSession();

  if (!session?.user?.id) {
    return null;
  }

  const objectIdHexRegex = /^[0-9a-f]{24}$/i;
  const isValidId = typeof session.user.id === "string" && objectIdHexRegex.test(session.user.id);
  if (!isValidId) {
    return null;
  }

  const [rows] = await db.query(
    "SELECT * FROM backend_users WHERE id = ? LIMIT 1",
    [session.user.id]
  );
  const user = /** @type {BackendUserRow | undefined} */ (
    /** @type {BackendUserRow[]} */ (rows)[0]
  );
  return user ? toClient(user) : null;
}

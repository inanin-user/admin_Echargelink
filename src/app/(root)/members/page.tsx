import { getSession } from "@/lib/session";
import db from "@/lib/db";
import { toClient } from "@/lib/mongoCompat";
import React from "react";
import type { BackendUserRow } from "@/mysql_types/backendUser";
import MembersComponent from "@/components/members/MembersComponent";

const page = async () => {
  const session = await getSession();
  const userId = session?.user?.id ?? "";
  const [rows] = await db.query(
    "SELECT * FROM backend_users WHERE id = ? LIMIT 1",
    [userId]
  );
  const currentUserRow = /** @type {BackendUserRow | undefined} */ (
    /** @type {BackendUserRow[]} */ (rows)[0]
  );
  const currentUser = currentUserRow ? toClient(currentUserRow) : undefined;
  return <MembersComponent currentUser={currentUser} />;
};

export default page;

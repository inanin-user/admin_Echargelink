import SettingsComponent from "@/components/settings/SettingsComponent";
import { getSession } from "@/lib/session";
import { IronSession } from "iron-session";
import React from "react";
import { SessionData } from "../../../../types/session";
import db from "@/lib/db";
import { toClient } from "@/lib/mongoCompat";

/** @typedef {import("@/mysql_types/backendUser").BackendUserRow} BackendUserRow */

const page = async () => {
  const session = (await getSession()) as IronSession<SessionData>;
  const userId = session.user ? session.user.id : "";

  const [rows] = await db.query(
    "SELECT * FROM backend_users WHERE id = ? LIMIT 1",
    [userId]
  );
  const currentUser = /** @type {BackendUserRow | undefined} */ (
    /** @type {BackendUserRow[]} */ (rows)[0]
  );
  const clientUser = toClient(currentUser);

  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <SettingsComponent currentUser={clientUser} />
    </div>
  );
};

export default page;
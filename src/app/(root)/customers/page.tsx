import CustomersComponent from "@/components/customers/CustomersComponent";
import { getSession } from "@/lib/session";
import { IronSession } from "iron-session";
import { SessionData } from "../../../../types/session";
import { toClient } from "@/lib/mongoCompat";

// Server Action to fetch current user
export async function getCurrentUser(userId: string) {
  if (!userId) return null;
  const [rows] = await import("@/lib/db").then(m => m.db).then(db => db.query(
    "SELECT * FROM backend_users WHERE id = ? LIMIT 1",
    [userId]
  ));
  const user = /** @type {import("@/mysql_types/backendUser").BackendUser | undefined} */ (
    /** @type {any[]} */ (rows)[0]
  );
  return user ? toClient(user) : null;
}

const page = async () => {
  const session = (await getSession()) as IronSession<SessionData>;
  const currentUser = await getCurrentUser(session?.user?.id ?? "");
  return <CustomersComponent currentUser={currentUser}/>;
};

export default page;
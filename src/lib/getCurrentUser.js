import { getSession } from "./session";
import BackendUser from "../models/BackendUser";

export async function getCurrentUser() {
  const session = await getSession();
  const currentUser = await BackendUser.findById(
    session.user ? session.user.id : ""
  );
  return currentUser;
}

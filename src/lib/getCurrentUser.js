import { getSession } from "./session";
import BackendUser from "../models/BackendUser";
import { connectMongoDB } from "./mongodb";

export async function getCurrentUser() {
  await connectMongoDB();
  const session = await getSession();

  if (!session?.user?.id) {
    return null;
  }

  const currentUser = await BackendUser.findById(session.user.id);
  return currentUser;
}

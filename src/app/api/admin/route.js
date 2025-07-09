import { connectMongoDB } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import BackendUser from "../../../models/BackendUser";
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../lib/getCurrentUser";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET() {
  const session = await getSession();
  const currentUser = await getCurrentUser();

  try {
    await connectMongoDB();
    const user = await BackendUser.findById(session.user.id);

    let accounts;

    if (user.level === 2) {
      accounts = await BackendUser.find({
        level: { $in: [2, 3] },
        client: currentUser.client,
      });
    } else {
      accounts = await BackendUser.find();
    }

    const sortedData = accounts.sort((a, b) => {
      if (a.username === session.user.username) return -1;
      if (b.username === session.user.username) return 1;
      return 0;
    });

    return NextResponse.json(sortedData, { status: 200 });
  } catch (error) {
    console.error(error); // Log error for debugging
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

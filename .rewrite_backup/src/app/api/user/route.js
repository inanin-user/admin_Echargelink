import { getSession } from "@/lib/session";
import BackendUser from "@/models/BackendUser";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getSession();
  if (session && session.user) {
    const user = await BackendUser.findById(session.user.id);
    if (!user) {
      return NextResponse.json(
        { message: "Account not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(user, {
      headers: { "Cache-Control": "no-store" },
    });
  } else {
    return NextResponse.json({ message: "Not logged in" }, { status: 401 });
  }
}

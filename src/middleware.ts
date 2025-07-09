import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { NextRequest } from "next/server";
import { IronSession } from "iron-session";
import { SessionData } from "../types/session";
export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log("Middleware: ", pathname)

  // Cast the session to IronSession<SessionData>
  const session = await getSession() as IronSession<SessionData>;

  if (!session || !session.user) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  const response = NextResponse.next();

  response.headers.set("x-pathname", pathname);

  return response;
}

export const config = {
  matcher: ["/", "/category", "/inventory", "/setting", "/orders", "/product", "/accounts", "/quotations", "/customers", "/notifications", ],
};
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";

export const sessionOptions = {
  password: process.env.SECRET_COOKIE_PASSWORD as string,
  cookieName: "eshopadminpaymentgateway4_cookiename",
  cookieOptions: {
    // secure: process.env.NODE_ENV === "production",
    secure: false,
    maxAge: 4 * 60 * 60 // 4 hours in seconds
  },
};

export function getSession() {
  return getIronSession(cookies(), sessionOptions);
}

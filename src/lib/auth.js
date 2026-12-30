import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import db from "@/lib/db";

/** @typedef {import("@/mysql_types/accounts").BackendUser} BackendUser */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** @type {import("next-auth").NextAuthOptions} */
export const authOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const rawEmail = credentials?.email;
        const password = credentials?.password;

        if (typeof rawEmail !== "string" || typeof password !== "string") {
          return null;
        }

        const email = rawEmail.trim().toLowerCase();
        if (!emailRegex.test(email) || password.length === 0) {
          return null;
        }

        const [rows] = await db.query(
          `SELECT
             id,
             email,
             name,
             username,
             password,
             role,
             active,
             client,
             image
           FROM backend_users
           WHERE LOWER(email) = ?
           LIMIT 1`,
          [email]
        );

        const user = /** @type {BackendUser | undefined} */ (
          /** @type {BackendUser[]} */ (rows)[0]
        );

        if (!user || !user.password) {
          return null;
        }

        if (typeof user.active !== "undefined" && !Boolean(user.active)) {
          return null;
        }

        const passwordMatches = await bcrypt.compare(password, user.password);
        if (!passwordMatches) {
          return null;
        }

        return {
          id: String(user.id),
          email: String(user.email),
          name: String(user.name ?? user.username ?? user.email),
          username: String(user.username ?? user.name ?? user.email),
          role: String(user.role ?? "user"),
          client: user.client ? String(user.client) : "",
          image: user.image ? String(user.image) : null,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.role = user.role;
        token.client = user.client;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.username = String(token.username ?? token.name ?? "");
        session.user.role = String(token.role ?? "user");
        session.user.client = String(token.client ?? "");
      }
      return session;
    },
  },
};

export default authOptions;
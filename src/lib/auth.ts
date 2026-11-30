import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth/next";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { getSettings } from "@/lib/settings";
import { BONUS_COOKIE, BONUS_COOKIE_OPTIONS, isGoogleConfigured } from "@/lib/bonus";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import type { Role } from "@/lib/types";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Email/Password",
      credentials: {
        email: { label: "อีเมล", type: "email" },
        password: { label: "รหัสผ่าน", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase().trim();
        const password = credentials?.password;
        if (!email || !password) return null;

        if (!rateLimit(`login:${email}`, 5, 5 * 60 * 1000)) {
          throw new Error("พยายามเข้าสู่ระบบบ่อยเกินไป กรุณาลองใหม่ในอีกไม่กี่นาที");
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;
        if (user.suspended) throw new Error("บัญชีนี้ถูกระงับ กรุณาติดต่อแอดมิน");

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as Role,
        };
      },
    }),
    ...(isGoogleConfigured()
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
  ],
  callbacks: {
    // Google: the first sign-in creates a member account (with the sign-up
    // bonus); later ones log into the account with the same email.
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      const email = profile?.email?.toLowerCase().trim();
      if (!email || (profile as { email_verified?: boolean }).email_verified === false) return "/login?error=google";
      const existing = await prisma.user.findUnique({ where: { email }, select: { suspended: true } });
      if (existing) return existing.suspended ? "/login?error=suspended" : true;
      let bonus = (await getSettings()).signupBonusCents;
      let jar: Awaited<ReturnType<typeof cookies>> | null = null;
      try {
        jar = await cookies();
        if (jar.get(BONUS_COOKIE)) bonus = 0;
      } catch {
        // no request cookies here: give the bonus (one per Google account anyway)
      }
      try {
        await prisma.user.create({
          data: {
            name: (profile?.name || email.split("@")[0]).slice(0, 80),
            email,
            // Never used to sign in; "ลืมรหัสผ่าน" can set a real one later.
            passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 10),
            role: "MEMBER",
            coinCents: bonus,
            ...(bonus > 0 ? { coinLogs: { create: { kind: "BONUS", deltaCents: bonus, note: "โบนัสสมัครสมาชิก (Google)" } } } : {}),
          },
        });
        if (bonus > 0) jar?.set(BONUS_COOKIE, "1", BONUS_COOKIE_OPTIONS);
      } catch (error) {
        // Created a moment ago by a second tap: fine.
        if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider === "google") {
          const db = await prisma.user.findUnique({ where: { email: user.email!.toLowerCase().trim() }, select: { id: true, role: true } });
          if (db) {
            token.id = db.id;
            token.role = db.role as Role;
          }
        } else {
          token.id = user.id;
          token.role = user.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export function getSession() {
  return getServerSession(authOptions);
}

export async function requireUser() {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new Error("FORBIDDEN");
  }
  return user;
}

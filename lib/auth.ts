import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";
import prisma from "./prisma";
import bcrypt from "bcryptjs";
import { createHmac } from "node:crypto";
import { clientIp, isRateLimited } from "./rateLimit";

// Changes whenever the password changes, which invalidates older sessions.
function passwordVersion(passwordHash: string) {
  return createHmac("sha256", process.env.NEXTAUTH_SECRET!)
    .update(passwordHash)
    .digest("hex")
    .slice(0, 32);
}

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const authOptions = {
  session: {
    strategy: "jwt" as const,
  },
  providers: [
    CredentialsProvider({
      name: "Credential",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const ip = clientIp(req?.headers);
        const windowSeconds = 15 * 60;
        if (
          (await isRateLimited("login-ip", ip, 50, windowSeconds)) ||
          (await isRateLimited("login-email-ip", `${parsed.data.email}|${ip}`, 10, windowSeconds)) ||
          (await isRateLimited("login-email", parsed.data.email, 50, windowSeconds))
        ) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });

        if (!user?.password) return null;

        const validPassword = await bcrypt.compare(parsed.data.password, user.password);
        if (!validPassword || !user.isVerfied) return null;

        return {
          id: user.id,
          email: user.email,
          pwv: passwordVersion(user.password),
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.id = user.id;
        token.pwv = user.pwv;
        return token;
      }

      const current = typeof token.id === "string"
        ? await prisma.user.findUnique({ where: { id: token.id }, select: { password: true } })
        : null;
      // Throwing makes NextAuth clear the cookie and treat the request as signed out.
      if (!current?.password || token.pwv !== passwordVersion(current.password)) {
        throw new Error("Session is no longer valid.");
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session.user) session.user.id = token.id;
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

import { db } from "@/lib/db";
import { compare } from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getServerSession } from "next-auth";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/admin/login" },
  providers: [CredentialsProvider({
    name: "Admin",
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Mật khẩu", type: "password" } },
    async authorize(credentials) {
      if (!credentials?.email || !credentials.password) return null;
      const user = await db.adminUser.findUnique({ where: { email: credentials.email.toLowerCase() } });
      if (!user?.active || !(await compare(credentials.password, user.passwordHash))) return null;
      return { id: user.id, email: user.email, name: user.name, role: user.role };
    },
  })],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.id = user.id; token.role = (user as { role: string }).role; }
      return token;
    },
    async session({ session, token }) {
      if (session.user) { session.user.id = token.id as string; session.user.role = token.role as string; }
      return session;
    },
  },
};

export async function adminSession(roles?: string[]) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || (roles && !roles.includes(session.user.role))) return null;
  const user = await db.adminUser.findUnique({ where: { id: session.user.id }, select: { active: true, role: true } });
  if (!user?.active || (roles && !roles.includes(user.role))) return null;
  return session;
}

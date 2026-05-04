import { DrizzleAdapter } from "@auth/drizzle-adapter";
import GitHubProvider from "next-auth/providers/github";
import type { Adapter } from "next-auth/adapters";
import type { NextAuthOptions } from "next-auth";

import { getDb, schema } from "@/server/db";

function getAdapter(): Adapter | undefined {
  if (!process.env.DATABASE_URL) {
    return undefined;
  }

  return DrizzleAdapter(getDb(), {
    usersTable: schema.users,
    accountsTable: schema.accounts,
    sessionsTable: schema.sessions,
    verificationTokensTable: schema.verificationTokens,
  }) as Adapter;
}

export function getAuthOptions(): NextAuthOptions {
  return {
    adapter: getAdapter(),
    session: {
      strategy: process.env.DATABASE_URL ? "database" : "jwt",
    },
    providers: [
      GitHubProvider({
        clientId: process.env.AUTH_GITHUB_ID ?? process.env.GITHUB_ID ?? "",
        clientSecret:
          process.env.AUTH_GITHUB_SECRET ?? process.env.GITHUB_SECRET ?? "",
      }),
    ],
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
    pages: {
      signIn: "/",
    },
    callbacks: {
      session({ session, user, token }) {
        if (session.user) {
          session.user.id = user?.id ?? token.sub ?? "";
        }

        return session;
      },
    },
  };
}

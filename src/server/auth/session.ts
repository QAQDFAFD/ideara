import { getServerSession } from "next-auth";

import { getAuthOptions } from "./config";

export async function auth() {
  return getServerSession(getAuthOptions());
}

export async function requireUser() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  return session.user;
}

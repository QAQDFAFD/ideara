"use client";

import { signIn, signOut } from "next-auth/react";
import { GitBranch, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

export function GitHubSignInButton() {
  return (
    <Button
      size="lg"
      className="h-11 rounded-md px-5"
      onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
    >
      <GitBranch className="size-4" />
      Continue with GitHub
    </Button>
  );
}

export function SignOutButton() {
  return (
    <Button
      variant="outline"
      className="rounded-md"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      <LogOut className="size-4" />
      Sign out
    </Button>
  );
}

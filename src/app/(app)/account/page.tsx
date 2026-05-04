import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, GitBranch } from "lucide-react";

import { SignOutButton } from "@/components/auth/auth-buttons";
import { ThemeSettings } from "@/components/account/theme-settings";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { normalizeAccentColor, normalizeThemeMode } from "@/lib/theme";
import { requireUser } from "@/server/auth/session";
import { getPreferences } from "@/server/api/services";

export default async function AccountPage() {
  const user = await requireUser();
  const preferences = await getPreferences(user.id);

  return (
    <main className="min-h-screen bg-muted/25">
      <div className="mx-auto max-w-5xl px-6 py-8">
        <Button asChild variant="ghost" className="rounded-md">
          <Link href="/dashboard">
            <ArrowLeft className="size-4" />
            Back to workspace
          </Link>
        </Button>
        <div className="mt-8 rounded-md border bg-background p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? "User avatar"}
                  width={64}
                  height={64}
                  className="size-16 rounded-md"
                />
              ) : (
                <div className="flex size-16 items-center justify-center rounded-md bg-primary/10 text-xl font-semibold text-primary">
                  {user.name?.slice(0, 1) ?? "U"}
                </div>
              )}
              <div>
                <h1 className="text-2xl font-semibold">Personal center</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {user.name} · {user.email}
                </p>
              </div>
            </div>
            <SignOutButton />
          </div>
          <Separator className="my-6" />
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <GitBranch className="size-4" />
            Signed in with GitHub. Ideara is designed to be opened and deployed
            from your own repository.
          </div>
        </div>

        <div className="mt-6">
          <ThemeSettings
            initialThemeMode={normalizeThemeMode(preferences.themeMode)}
            initialAccentColor={normalizeAccentColor(preferences.accentColor)}
          />
        </div>
      </div>
    </main>
  );
}

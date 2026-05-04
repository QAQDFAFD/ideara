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
      <div className="mx-auto max-w-2xl px-5 py-6">
        <Button asChild variant="ghost" size="sm" className="rounded-md text-xs">
          <Link href="/dashboard">
            <ArrowLeft className="size-3.5" />
            Back to workspace
          </Link>
        </Button>
        <div className="mt-5 rounded-md border bg-background p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? "User avatar"}
                  width={48}
                  height={48}
                  className="size-11 rounded-md"
                />
              ) : (
                <div className="flex size-11 items-center justify-center rounded-md bg-primary/10 text-base font-semibold text-primary">
                  {user.name?.slice(0, 1) ?? "U"}
                </div>
              )}
              <div>
                <h1 className="text-base font-semibold">Personal center</h1>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {user.name} · {user.email}
                </p>
              </div>
            </div>
            <SignOutButton />
          </div>
          <Separator className="my-4" />
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <GitBranch className="size-3.5" />
            Signed in with GitHub. Deploy from your own repository.
          </div>
        </div>

        <div className="mt-4">
          <ThemeSettings
            initialThemeMode={normalizeThemeMode(preferences.themeMode)}
            initialAccentColor={normalizeAccentColor(preferences.accentColor)}
          />
        </div>
      </div>
    </main>
  );
}

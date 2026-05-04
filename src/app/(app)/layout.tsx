import { redirect } from "next/navigation";

import { AccentProvider } from "@/components/providers/accent-provider";
import { normalizeAccentColor, normalizeThemeMode } from "@/lib/theme";
import { auth } from "@/server/auth/session";
import { getPreferences } from "@/server/api/services";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const preferences = await getPreferences(session.user.id);

  return (
    <AccentProvider
      accentColor={normalizeAccentColor(preferences.accentColor)}
      themeMode={normalizeThemeMode(preferences.themeMode)}
    >
      {children}
    </AccentProvider>
  );
}

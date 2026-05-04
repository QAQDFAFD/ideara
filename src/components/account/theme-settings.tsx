"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ACCENT_COLORS,
  THEME_MODES,
  accentColorClassNames,
  type AccentColor,
  type ThemeMode,
} from "@/lib/theme";
import { cn } from "@/lib/utils";
import { trpc } from "@/trpc/react";

const accentLabels: Record<AccentColor, string> = {
  violet: "Violet",
  blue: "Blue",
  pink: "Pink",
  cyan: "Cyan",
};

export function ThemeSettings({
  initialThemeMode,
  initialAccentColor,
}: {
  initialThemeMode: ThemeMode;
  initialAccentColor: AccentColor;
}) {
  const { setTheme } = useTheme();
  const [themeMode, setThemeMode] = useState(initialThemeMode);
  const [accentColor, setAccentColor] = useState(initialAccentColor);
  const updatePreferences = trpc.preferences.update.useMutation();

  useEffect(() => {
    setTheme(themeMode);
  }, [setTheme, themeMode]);

  useEffect(() => {
    const classNames = Object.values(accentColorClassNames);
    document.documentElement.classList.remove(...classNames);
    document.documentElement.classList.add(accentColorClassNames[accentColor]);
  }, [accentColor]);

  function persist(nextThemeMode = themeMode, nextAccentColor = accentColor) {
    updatePreferences.mutate({
      themeMode: nextThemeMode,
      accentColor: nextAccentColor,
    });
  }

  return (
    <div id="appearance" className="rounded-md border bg-background p-6">
      <div>
        <h2 className="text-lg font-semibold">Appearance</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose how Ideara feels while you draw and organize boards.
        </p>
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="space-y-2">
          <Label>Theme</Label>
          <Select
            value={themeMode}
            onValueChange={(value: ThemeMode) => {
              setThemeMode(value);
              persist(value, accentColor);
            }}
          >
            <SelectTrigger className="rounded-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {THEME_MODES.map((mode) => (
                <SelectItem key={mode} value={mode}>
                  {mode[0].toUpperCase() + mode.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Accent color</Label>
          <div className="flex flex-wrap gap-2">
            {ACCENT_COLORS.map((color) => (
              <Button
                key={color}
                variant={accentColor === color ? "default" : "outline"}
                className={cn("rounded-md", accentColor === color && "text-white")}
                onClick={() => {
                  setAccentColor(color);
                  persist(themeMode, color);
                }}
              >
                {accentColor === color ? <Check className="size-4" /> : null}
                {accentLabels[color]}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        {updatePreferences.isPending
          ? "Saving preferences..."
          : "Preferences are saved to your account."}
      </p>
    </div>
  );
}

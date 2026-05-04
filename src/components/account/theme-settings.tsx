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
    <div id="appearance" className="rounded-md border bg-background p-5">
      <div>
        <h2 className="text-sm font-semibold">Appearance</h2>
        <p className="mt-0.5 text-[13px] text-muted-foreground">
          Choose how Ideara feels while you draw and organize boards.
        </p>
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-[180px_1fr]">
        <div className="space-y-1.5">
          <Label className="text-xs">Theme</Label>
          <Select
            value={themeMode}
            onValueChange={(value: ThemeMode) => {
              setThemeMode(value);
              persist(value, accentColor);
            }}
          >
            <SelectTrigger className="h-8 rounded-md text-[13px]">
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
        <div className="space-y-1.5">
          <Label className="text-xs">Accent color</Label>
          <div className="flex flex-wrap gap-1.5">
            {ACCENT_COLORS.map((color) => (
              <Button
                key={color}
                variant={accentColor === color ? "default" : "outline"}
                size="sm"
                className={cn(
                  "rounded-md text-xs",
                  accentColor === color && "text-white",
                )}
                onClick={() => {
                  setAccentColor(color);
                  persist(themeMode, color);
                }}
              >
                {accentColor === color ? <Check className="size-3.5" /> : null}
                {accentLabels[color]}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        {updatePreferences.isPending
          ? "Saving preferences..."
          : "Preferences are saved to your account."}
      </p>
    </div>
  );
}

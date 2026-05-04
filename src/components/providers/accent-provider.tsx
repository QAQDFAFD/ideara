"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";

import {
  accentColorClassNames,
  type AccentColor,
  type ThemeMode,
} from "@/lib/theme";

export function AccentProvider({
  accentColor,
  themeMode,
  children,
}: {
  accentColor: AccentColor;
  themeMode: ThemeMode;
  children: React.ReactNode;
}) {
  const { setTheme } = useTheme();

  useEffect(() => {
    setTheme(themeMode);
  }, [setTheme, themeMode]);

  useEffect(() => {
    const classNames = Object.values(accentColorClassNames);
    document.documentElement.classList.remove(...classNames);
    document.documentElement.classList.add(accentColorClassNames[accentColor]);

    return () => document.documentElement.classList.remove(...classNames);
  }, [accentColor]);

  return children;
}

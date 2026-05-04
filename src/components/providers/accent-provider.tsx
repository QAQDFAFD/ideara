"use client";

import { useEffect } from "react";

import { accentColorClassNames, type AccentColor } from "@/lib/theme";

export function AccentProvider({
  accentColor,
  children,
}: {
  accentColor: AccentColor;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const classNames = Object.values(accentColorClassNames);
    document.documentElement.classList.remove(...classNames);
    document.documentElement.classList.add(accentColorClassNames[accentColor]);

    return () => document.documentElement.classList.remove(...classNames);
  }, [accentColor]);

  return children;
}

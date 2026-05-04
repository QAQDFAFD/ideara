export const THEME_MODES = ["system", "light", "dark"] as const;
export const ACCENT_COLORS = ["violet", "blue", "pink", "cyan"] as const;

export type ThemeMode = (typeof THEME_MODES)[number];
export type AccentColor = (typeof ACCENT_COLORS)[number];

export function normalizeThemeMode(value: string | null | undefined): ThemeMode {
  return THEME_MODES.includes(value as ThemeMode) ? (value as ThemeMode) : "system";
}

export function normalizeAccentColor(
  value: string | null | undefined,
): AccentColor {
  return ACCENT_COLORS.includes(value as AccentColor)
    ? (value as AccentColor)
    : "violet";
}

export const accentColorClassNames: Record<AccentColor, string> = {
  violet: "theme-violet",
  blue: "theme-blue",
  pink: "theme-pink",
  cyan: "theme-cyan",
};

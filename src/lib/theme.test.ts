import { describe, expect, it } from "vitest";

import {
  ACCENT_COLORS,
  THEME_MODES,
  normalizeAccentColor,
  normalizeThemeMode,
} from "./theme";

describe("theme preferences", () => {
  it("keeps supported theme modes and falls back to system", () => {
    expect(normalizeThemeMode("dark")).toBe("dark");
    expect(normalizeThemeMode("light")).toBe("light");
    expect(normalizeThemeMode("system")).toBe("system");
    expect(normalizeThemeMode("sepia")).toBe("system");
    expect(THEME_MODES).toEqual(["system", "light", "dark"]);
  });

  it("keeps supported accent colors and falls back to violet", () => {
    expect(normalizeAccentColor("blue")).toBe("blue");
    expect(normalizeAccentColor("pink")).toBe("pink");
    expect(normalizeAccentColor("cyan")).toBe("cyan");
    expect(normalizeAccentColor("orange")).toBe("violet");
    expect(ACCENT_COLORS).toEqual(["violet", "blue", "pink", "cyan"]);
  });
});

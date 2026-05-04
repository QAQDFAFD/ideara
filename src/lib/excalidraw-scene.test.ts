import { describe, expect, it } from "vitest";

import { parseSceneJson } from "./excalidraw-scene";

describe("parseSceneJson", () => {
  it("returns null for empty or invalid scene data", () => {
    expect(parseSceneJson(null)).toBeNull();
    expect(parseSceneJson("")).toBeNull();
    expect(parseSceneJson("{bad json")).toBeNull();
  });

  it("parses valid Excalidraw scene JSON", () => {
    const parsed = parseSceneJson(
      JSON.stringify({
        type: "excalidraw",
        version: 2,
        source: "ideara",
        elements: [{ id: "shape-1", type: "rectangle" }],
        appState: { viewBackgroundColor: "#ffffff" },
        files: {},
      }),
    );

    expect(parsed?.elements).toHaveLength(1);
    expect(parsed?.appState.viewBackgroundColor).toBe("#ffffff");
    expect(parsed?.files).toEqual({});
  });
});

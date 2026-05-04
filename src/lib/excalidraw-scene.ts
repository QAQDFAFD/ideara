export type IdearaScene = {
  type?: string;
  version?: number;
  source?: string;
  elements: unknown[];
  appState: Record<string, unknown>;
  files?: Record<string, unknown>;
};

export function parseSceneJson(sceneJson: string | null | undefined) {
  if (!sceneJson) {
    return null;
  }

  try {
    const parsed = JSON.parse(sceneJson) as Partial<IdearaScene>;

    if (!Array.isArray(parsed.elements) || typeof parsed.appState !== "object") {
      return null;
    }

    return {
      elements: parsed.elements,
      appState: parsed.appState ?? {},
      files: parsed.files ?? {},
    };
  } catch {
    return null;
  }
}

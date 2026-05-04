"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Download, Loader2, Save, Tag } from "lucide-react";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  exportToBlob,
  exportToSvg,
  serializeAsJSON,
} from "@excalidraw/excalidraw";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { parseSceneJson } from "@/lib/excalidraw-scene";
import { trpc } from "@/trpc/react";

const Excalidraw = dynamic(
  async () => (await import("@excalidraw/excalidraw")).Excalidraw,
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Loading whiteboard...
      </div>
    ),
  },
);

type SaveStatus = "saved" | "saving" | "dirty" | "error";

export function BoardEditor({
  board,
}: {
  board: {
    id: string;
    title: string;
    description: string;
    tags: string[];
    sceneJson: string | null;
    lastSavedAt: Date | null;
  };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(board.title);
  const [description, setDescription] = useState(board.description);
  const [tagText, setTagText] = useState(board.tags.join(", "));
  const [status, setStatus] = useState<SaveStatus>("saved");
  const initialData = useMemo(
    () => parseSceneJson(board.sceneJson),
    [board.sceneJson],
  );
  const latestSceneJson = useRef(board.sceneJson);
  const latestExportData = useRef<{
    elements: readonly unknown[];
    appState: unknown;
    files: unknown;
  }>({
    elements: initialData?.elements ?? [],
    appState: initialData?.appState ?? {},
    files: initialData?.files ?? {},
  });
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateBoard = trpc.board.update.useMutation({
    onMutate() {
      setStatus("saving");
    },
    onSuccess() {
      setStatus("saved");
      router.refresh();
    },
    onError() {
      setStatus("error");
    },
  });

  const saveScene = useCallback(
    (sceneJson = latestSceneJson.current) => {
      updateBoard.mutate({
        id: board.id,
        title,
        description,
        tags: tagText
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        sceneJson,
      });
    },
    [board.id, description, tagText, title, updateBoard],
  );

  async function download(format: "png" | "svg") {
    const { elements, appState, files } = latestExportData.current;

    if (format === "png") {
      const blob = await exportToBlob({
        elements: elements as never,
        appState: appState as never,
        files: files as never,
        mimeType: "image/png",
        exportPadding: 16,
      });
      downloadBlob(blob, `${title || "ideara-board"}.png`);
      return;
    }

    const svg = await exportToSvg({
      elements: elements as never,
      appState: appState as never,
      files: files as never,
      exportPadding: 16,
    });
    const blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
    downloadBlob(blob, `${title || "ideara-board"}.svg`);
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 bg-background xl:grid-cols-[minmax(0,1fr)_320px]">
      <main className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-muted/20">
        <div className="absolute left-1/2 top-5 z-10 flex -translate-x-1/2 items-center gap-2 rounded-md border bg-background/95 px-3 py-2 shadow-sm backdrop-blur">
          <Input
            aria-label="Board title"
            className="h-8 w-48 border-0 bg-transparent px-2 text-center font-semibold shadow-none focus-visible:ring-0"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setStatus("dirty");
            }}
            onBlur={() => saveScene()}
          />
          <Separator orientation="vertical" className="h-5" />
          <Button
            size="sm"
            className="h-8 rounded-md"
            disabled={updateBoard.isPending}
            onClick={() => saveScene()}
          >
            {updateBoard.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save
          </Button>
        </div>

        <div className="h-[calc(100vh-4rem)]">
          <Excalidraw
            initialData={(initialData ?? undefined) as never}
            onChange={(elements, appState, files) => {
              latestExportData.current = { elements, appState, files };
              latestSceneJson.current = serializeAsJSON(
                elements,
                appState,
                files,
                "database",
              );
              setStatus("dirty");

              if (saveTimer.current) {
                clearTimeout(saveTimer.current);
              }

              saveTimer.current = setTimeout(() => {
                saveScene(latestSceneJson.current);
              }, 1200);
            }}
            UIOptions={{
              canvasActions: {
                export: false,
                loadScene: false,
                saveAsImage: false,
              },
            }}
          />
        </div>
      </main>

      <aside className="hidden border-l bg-background p-6 xl:block">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Board
            </p>
            <h2 className="mt-2 truncate text-lg font-semibold">{title}</h2>
          </div>
          <Badge variant={status === "error" ? "destructive" : "secondary"}>
            {status === "saving"
              ? "Saving"
              : status === "dirty"
                ? "Unsaved"
                : status === "error"
                  ? "Error"
                  : "Saved"}
          </Badge>
        </div>
        <Separator className="my-6" />
        <div className="space-y-6">
          <section>
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Description
            </label>
            <Textarea
              className="mt-3 min-h-24 resize-none rounded-md"
              placeholder="Add a description..."
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setStatus("dirty");
              }}
              onBlur={() => saveScene()}
            />
          </section>
          <section>
            <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Tags
            </label>
            <div className="relative mt-3">
              <Tag className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="rounded-md pl-9"
                placeholder="ideas, roadmap"
                value={tagText}
                onChange={(event) => {
                  setTagText(event.target.value);
                  setStatus("dirty");
                }}
                onBlur={() => saveScene()}
              />
            </div>
          </section>
          <section>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Recent save
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {board.lastSavedAt
                ? board.lastSavedAt.toLocaleString()
                : "Not saved yet"}
            </p>
          </section>
          <section>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Export
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="rounded-md"
                onClick={() => download("png")}
              >
                <Download className="size-4" />
                PNG
              </Button>
              <Button
                variant="outline"
                className="rounded-md"
                onClick={() => download("svg")}
              >
                <Download className="size-4" />
                SVG
              </Button>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

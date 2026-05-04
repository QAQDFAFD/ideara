"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  CheckCircle2,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Folder,
  LayoutList,
  Loader2,
  Info,
  Save,
  Tag,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  exportToBlob,
  exportToSvg,
  serializeAsJSON,
} from "@excalidraw/excalidraw";

import { IdearaLogo } from "@/components/brand/logo";
import { UserMenu } from "@/components/app/user-menu";
import { BoardList } from "@/components/boards/board-list";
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

type BoardItem = { id: string; title: string; updatedAt: Date };

export function BoardEditor({
  board,
  boards,
  workspaceId,
  workspaceName,
  user,
}: {
  board: {
    id: string;
    title: string;
    description: string;
    tags: string[];
    sceneJson: string | null;
    lastSavedAt: Date | null;
  };
  boards: BoardItem[];
  workspaceId: string;
  workspaceName: string;
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const [title, setTitle] = useState(board.title);
  const [description, setDescription] = useState(board.description);
  const [tagText, setTagText] = useState(board.tags.join(", "));
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [leftOpen, setLeftOpen] = useState(false);
  const [rightOpen, setRightOpen] = useState(true);
  const isDirty = useRef(false);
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
  const latestTitle = useRef(title);
  const latestDescription = useRef(description);
  const latestTagText = useRef(tagText);

  useEffect(() => { latestTitle.current = title; }, [title]);
  useEffect(() => { latestDescription.current = description; }, [description]);
  useEffect(() => { latestTagText.current = tagText; }, [tagText]);

  const updateBoard = trpc.board.update.useMutation({
    onMutate() {
      setStatus("saving");
    },
    onSuccess() {
      setStatus("saved");
      isDirty.current = false;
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
        title: latestTitle.current,
        description: latestDescription.current,
        tags: latestTagText.current
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        sceneJson,
      });
    },
    [board.id, updateBoard],
  );

  const saveIfDirty = useCallback(() => {
    if (isDirty.current && !updateBoard.isPending) {
      saveScene(latestSceneJson.current);
    }
  }, [saveScene, updateBoard.isPending]);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        saveIfDirty();
      }
    }
    function handleBeforeUnload() {
      saveIfDirty();
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [saveIfDirty]);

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

  const excalidrawTheme = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {/* Top bar */}
      <header className="flex h-11 shrink-0 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur">
        <IdearaLogo compact className="lg:hidden" />
        <Link
          href={`/dashboard?workspaceId=${workspaceId}`}
          className="hidden items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition hover:text-foreground lg:flex"
        >
          <Folder className="size-3.5" />
          {workspaceName}
        </Link>
        <span className="hidden text-xs text-muted-foreground/60 lg:block">/</span>
        <Input
          aria-label="Board title"
          className="h-7 w-36 border-0 bg-transparent px-1 text-[13px] font-medium shadow-none focus-visible:ring-0"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setStatus("dirty");
            isDirty.current = true;
          }}
          onBlur={() => saveIfDirty()}
        />

        <div className="ml-auto flex items-center gap-1.5">
          {status === "saving" ? (
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
              <Loader2 className="size-3 animate-spin" />
              Saving
            </span>
          ) : status === "error" ? (
            <Badge variant="destructive" className="text-[11px]">Error</Badge>
          ) : (
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
              <CheckCircle2 className="size-3.5 text-emerald-500" />
              Saved
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1 rounded-md px-2 text-xs"
            disabled={updateBoard.isPending}
            onClick={() => saveScene()}
          >
            <Save className="size-3.5" />
            Save
          </Button>
          <UserMenu image={user.image} name={user.name} email={user.email} />
        </div>
      </header>

      {/* Content area */}
      <div className="flex min-h-0 flex-1">
        {/* Left panel */}
        <div className="hidden min-h-0 shrink-0 border-r bg-background lg:flex lg:flex-col">
          {leftOpen ? (
            <div className="flex w-[220px] flex-1 flex-col">
              <div className="flex-1 overflow-y-auto p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Boards
                </p>
                <h2 className="mt-1 truncate text-sm font-semibold">
                  {workspaceName}
                </h2>
                <Separator className="my-2.5" />
                <BoardList boards={boards} activeBoardId={board.id} />
              </div>
              <button
                type="button"
                className="flex h-8 shrink-0 items-center justify-center gap-1.5 border-t text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground"
                onClick={() => setLeftOpen(false)}
                aria-label="Collapse boards list"
              >
                <ChevronsLeft className="size-3.5" />
                Collapse
              </button>
            </div>
          ) : (
            <div className="flex w-9 min-h-0 flex-1 flex-col">
              <div className="mt-auto flex justify-center border-t py-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => setLeftOpen(true)}
                  aria-label="Expand boards list"
                >
                  <LayoutList className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Canvas */}
        <main
          className="min-h-0 min-w-0 flex-1 overflow-hidden bg-muted/20"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              saveIfDirty();
            }
          }}
        >
          <div className="h-full">
            <Excalidraw
              theme={excalidrawTheme}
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
                isDirty.current = true;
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

        {/* Right panel */}
        <div className="hidden min-h-0 shrink-0 border-l bg-background xl:flex xl:flex-col">
          {rightOpen ? (
            <div className="flex w-[260px] flex-1 flex-col">
              <div className="flex-1 overflow-y-auto p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Board
                    </p>
                    <h2 className="mt-1 truncate text-sm font-semibold">{title}</h2>
                  </div>
                  <Badge
                    variant={status === "error" ? "destructive" : "secondary"}
                    className="text-[11px]"
                  >
                    {status === "saving"
                      ? "Saving"
                      : status === "dirty"
                        ? "Unsaved"
                        : status === "error"
                          ? "Error"
                          : "Saved"}
                  </Badge>
                </div>
                <Separator className="my-4" />
                <div className="space-y-4">
                  <section>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Description
                    </label>
                    <Textarea
                      className="mt-2 min-h-20 resize-none rounded-md text-[13px]"
                      placeholder="Add a description..."
                      value={description}
                      onChange={(event) => {
                        setDescription(event.target.value);
                        setStatus("dirty");
                        isDirty.current = true;
                      }}
                      onBlur={() => saveIfDirty()}
                    />
                  </section>
                  <section>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Tags
                    </label>
                    <div className="relative mt-2">
                      <Tag className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        className="rounded-md pl-8 text-[13px]"
                        placeholder="ideas, roadmap"
                        value={tagText}
                        onChange={(event) => {
                          setTagText(event.target.value);
                          setStatus("dirty");
                          isDirty.current = true;
                        }}
                        onBlur={() => saveIfDirty()}
                      />
                    </div>
                  </section>
                  <section>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Recent save
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {board.lastSavedAt
                        ? board.lastSavedAt.toLocaleString()
                        : "Not saved yet"}
                    </p>
                  </section>
                  <section>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Export
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        onClick={() => download("png")}
                      >
                        <Download className="size-3.5" />
                        PNG
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-md text-xs"
                        onClick={() => download("svg")}
                      >
                        <Download className="size-3.5" />
                        SVG
                      </Button>
                    </div>
                  </section>
                </div>
              </div>
              <button
                type="button"
                className="flex h-8 shrink-0 items-center justify-center gap-1.5 border-t text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground"
                onClick={() => setRightOpen(false)}
                aria-label="Collapse board details"
              >
                Collapse
                <ChevronsRight className="size-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex w-9 min-h-0 flex-1 flex-col">
              <div className="mt-auto flex justify-center border-t py-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => setRightOpen(true)}
                  aria-label="Expand board details"
                >
                  <Info className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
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

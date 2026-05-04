import Link from "next/link";
import { ArrowRight, FilePenLine } from "lucide-react";

import { AppSidebar } from "@/components/app/app-sidebar";
import { TopBar } from "@/components/app/top-bar";
import { BoardList } from "@/components/boards/board-list";
import { NewBoardButton } from "@/components/boards/new-board-button";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { requireUser } from "@/server/auth/session";
import {
  getActiveWorkspace,
  listBoards,
  listWorkspaces,
} from "@/server/api/services";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ workspaceId?: string }>;
}) {
  const [{ workspaceId }, user] = await Promise.all([
    searchParams,
    requireUser(),
  ]);
  const workspace = await getActiveWorkspace(user.id, workspaceId);
  const [workspaces, boards] = await Promise.all([
    listWorkspaces(user.id),
    listBoards(user.id, workspace.id),
  ]);
  const firstBoard = boards[0];

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar workspace={workspace} workspaces={workspaces} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={user}
          workspaceId={workspace.id}
          workspaceName={workspace.name}
        />
        <main className="grid min-h-0 flex-1 lg:grid-cols-[260px_minmax(0,1fr)]">
          <section className="hidden overflow-y-auto border-r bg-background p-4 lg:block">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Boards
                </p>
                <h1 className="mt-1 text-sm font-semibold">{workspace.name}</h1>
              </div>
              <FilePenLine className="size-4 text-primary" />
            </div>
            <Separator className="my-3" />
            <BoardList boards={boards} />
          </section>
          <section className="canvas-grid flex min-h-0 flex-col items-center justify-center bg-muted/20 p-6">
            {firstBoard ? (
              <div className="w-full max-w-lg rounded-md border bg-background p-6 shadow-sm">
                <p className="text-xs font-medium text-primary">Continue drawing</p>
                <h2 className="mt-2 text-xl font-semibold">{firstBoard.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Pick up where you left off in your personal whiteboard.
                </p>
                <Button asChild size="sm" className="mt-5 rounded-md">
                  <Link href={`/boards/${firstBoard.id}`}>
                    Open board
                    <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="w-full max-w-sm rounded-md border bg-background p-6 text-center shadow-sm">
                <div className="mx-auto flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <FilePenLine className="size-5" />
                </div>
                <h2 className="mt-4 text-lg font-semibold">Create your first board</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                  Start with a clean Excalidraw canvas and save every idea to
                  your own workspace.
                </p>
                <div className="mt-5">
                  <NewBoardButton workspaceId={workspace.id} />
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

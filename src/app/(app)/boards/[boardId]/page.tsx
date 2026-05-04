import { notFound } from "next/navigation";

import { AppSidebar } from "@/components/app/app-sidebar";
import { TopBar } from "@/components/app/top-bar";
import { BoardEditor } from "@/components/boards/board-editor";
import { BoardList } from "@/components/boards/board-list";
import { Separator } from "@/components/ui/separator";
import { requireUser } from "@/server/auth/session";
import {
  getBoard,
  getWorkspaceForUser,
  listBoards,
  listWorkspaces,
} from "@/server/api/services";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ boardId: string }>;
}) {
  const [{ boardId }, user] = await Promise.all([params, requireUser()]);
  const board = await getBoard(user.id, boardId);

  if (!board) {
    notFound();
  }

  const [workspace, workspaces, boards] = await Promise.all([
    getWorkspaceForUser(user.id, board.workspaceId),
    listWorkspaces(user.id),
    listBoards(user.id, board.workspaceId),
  ]);

  if (!workspace) {
    notFound();
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar workspace={workspace} workspaces={workspaces} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={user}
          workspaceId={workspace.id}
          workspaceName={workspace.name}
          boardTitle={board.title}
        />
        <div className="grid min-h-0 flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
          <section className="hidden border-r bg-background p-5 lg:block">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Boards
            </p>
            <h1 className="mt-2 text-xl font-semibold">{workspace.name}</h1>
            <Separator className="my-5" />
            <BoardList boards={boards} activeBoardId={board.id} />
          </section>
          <BoardEditor
            board={{
              id: board.id,
              title: board.title,
              description: board.description,
              tags: board.tags,
              sceneJson: board.sceneJson,
              lastSavedAt: board.lastSavedAt,
            }}
          />
        </div>
      </div>
    </div>
  );
}

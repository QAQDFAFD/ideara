import { notFound } from "next/navigation";

import { AppSidebar } from "@/components/app/app-sidebar";
import { BoardEditor } from "@/components/boards/board-editor";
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
      <BoardEditor
        board={{
          id: board.id,
          title: board.title,
          description: board.description,
          tags: board.tags,
          sceneJson: board.sceneJson,
          lastSavedAt: board.lastSavedAt,
        }}
        boards={boards}
        workspaceId={workspace.id}
        workspaceName={workspace.name}
        user={user}
      />
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { trpc } from "@/trpc/react";

export function NewBoardButton({ workspaceId }: { workspaceId?: string }) {
  const router = useRouter();
  const createBoard = trpc.board.create.useMutation({
    onSuccess(board) {
      router.push(`/boards/${board.id}`);
      router.refresh();
    },
  });

  return (
    <Button
      className="h-12 w-full justify-start rounded-md bg-linear-to-r from-pink-500 via-violet-500 to-blue-600 text-white shadow-sm hover:opacity-95"
      disabled={createBoard.isPending}
      onClick={() =>
        createBoard.mutate({ workspaceId, title: "Untitled Board" })
      }
    >
      <Plus className="size-4" />
      {createBoard.isPending ? "Creating..." : "New board"}
    </Button>
  );
}

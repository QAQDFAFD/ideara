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
      className="h-8 w-full justify-start rounded-md bg-primary text-primary-foreground text-[13px] shadow-sm hover:bg-primary/90"
      disabled={createBoard.isPending}
      onClick={() =>
        createBoard.mutate({ workspaceId, title: "Untitled Board" })
      }
    >
      <Plus className="size-3.5" />
      {createBoard.isPending ? "Creating..." : "New board"}
    </Button>
  );
}

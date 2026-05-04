import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BoardItem = {
  id: string;
  title: string;
  updatedAt: Date;
};

export function BoardList({
  boards,
  activeBoardId,
}: {
  boards: BoardItem[];
  activeBoardId?: string;
}) {
  return (
    <div className="space-y-2">
      {boards.map((board) => (
        <Link
          key={board.id}
          href={`/boards/${board.id}`}
          className={cn(
            "group flex gap-3 rounded-md border border-transparent p-2 transition hover:border-border hover:bg-muted/60",
            activeBoardId === board.id && "border-border bg-muted",
          )}
        >
          <div className="canvas-grid flex size-14 shrink-0 items-center justify-center rounded-md border bg-background">
            <div className="h-5 w-8 rounded-[5px] border border-primary/45" />
          </div>
          <div className="min-w-0 flex-1 py-1">
            <p className="truncate text-sm font-medium">{board.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Edited{" "}
              {formatDistanceToNow(board.updatedAt, { addSuffix: true })}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 shrink-0 opacity-0 group-hover:opacity-100"
            aria-label="Board actions"
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </Link>
      ))}
    </div>
  );
}

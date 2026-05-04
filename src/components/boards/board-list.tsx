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
    <div className="space-y-1">
      {boards.map((board) => (
        <Link
          key={board.id}
          href={`/boards/${board.id}`}
          className={cn(
            "group flex gap-2.5 rounded-md border border-transparent px-2 py-1.5 transition hover:border-border hover:bg-muted/60",
            activeBoardId === board.id && "border-border bg-muted",
          )}
        >
          <div className="canvas-grid flex size-10 shrink-0 items-center justify-center rounded border bg-background">
            <div className="h-3.5 w-6 rounded-[3px] border border-primary/40" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{board.title}</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {formatDistanceToNow(board.updatedAt, { addSuffix: true })}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-7 shrink-0 opacity-0 group-hover:opacity-100"
            aria-label="Board actions"
          >
            <MoreHorizontal className="size-3.5" />
          </Button>
        </Link>
      ))}
    </div>
  );
}

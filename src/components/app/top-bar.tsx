import Link from "next/link";
import { CheckCircle2, Folder } from "lucide-react";

import { IdearaLogo } from "@/components/brand/logo";
import { UserMenu } from "@/components/app/user-menu";

export function TopBar({
  boardTitle,
  user,
  workspaceId,
  workspaceName = "Personal Workspace",
}: {
  boardTitle?: string;
  workspaceId?: string;
  workspaceName?: string;
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur">
      <IdearaLogo compact className="lg:hidden" />
      <Link
        href={workspaceId ? `/dashboard?workspaceId=${workspaceId}` : "/dashboard"}
        className="hidden items-center gap-2 text-sm font-medium lg:flex"
      >
        <Folder className="size-4 text-muted-foreground" />
        {workspaceName}
      </Link>
      {boardTitle ? (
        <>
          <span className="hidden text-muted-foreground lg:block">/</span>
          <span className="truncate text-sm font-semibold">{boardTitle}</span>
        </>
      ) : null}
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
          <CheckCircle2 className="size-4 text-emerald-500" />
          Auto saved
        </div>
        <UserMenu image={user.image} name={user.name} email={user.email} />
      </div>
    </header>
  );
}

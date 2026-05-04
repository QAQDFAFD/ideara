import Link from "next/link";
import { Archive, LayoutDashboard, Search, Trash2 } from "lucide-react";

import { IdearaLogo } from "@/components/brand/logo";
import { NewBoardButton } from "@/components/boards/new-board-button";
import { WorkspaceSwitcher } from "@/components/app/workspace-switcher";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type WorkspaceItem = {
  id: string;
  name: string;
};

export function AppSidebar({
  workspace,
  workspaces,
}: {
  workspace: WorkspaceItem;
  workspaces: WorkspaceItem[];
}) {
  const navItems = [
    {
      label: "Boards",
      href: `/dashboard?workspaceId=${workspace.id}`,
      icon: LayoutDashboard,
    },
    {
      label: "Trash",
      href: `/dashboard?workspaceId=${workspace.id}&view=trash`,
      icon: Trash2,
    },
  ];

  return (
    <aside className="hidden w-[248px] shrink-0 border-r bg-background/95 p-4 lg:flex lg:flex-col">
      <IdearaLogo />
      <div className="mt-6">
        <WorkspaceSwitcher workspace={workspace} workspaces={workspaces} />
      </div>
      <div className="mt-8">
        <NewBoardButton workspaceId={workspace.id} />
      </div>
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-10 rounded-md pl-9"
          placeholder="Search boards..."
          aria-label="Search boards"
        />
      </div>
      <nav className="mt-6 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
              item.label === "Boards" && "bg-primary/10 text-primary",
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>
      <Separator className="my-6" />
      <div className="mt-auto rounded-md border bg-muted/35 p-3 text-xs text-muted-foreground">
        <div className="mb-2 flex items-center gap-2 text-foreground">
          <Archive className="size-4" />
          Open source
        </div>
        Ideara keeps v1 focused on personal boards, saved to your Postgres
        database.
      </div>
    </aside>
  );
}

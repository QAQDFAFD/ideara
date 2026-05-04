import Link from "next/link";
import { LayoutDashboard, Search, Trash2 } from "lucide-react";

import { IdearaLogo } from "@/components/brand/logo";
import { NewBoardButton } from "@/components/boards/new-board-button";
import { WorkspaceSwitcher } from "@/components/app/workspace-switcher";
import { Input } from "@/components/ui/input";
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
    <aside className="hidden w-[220px] shrink-0 border-r bg-background/95 px-3 py-3 lg:flex lg:flex-col">
      <IdearaLogo />
      <div className="mt-4">
        <WorkspaceSwitcher workspace={workspace} workspaces={workspaces} />
      </div>
      <div className="mt-4">
        <NewBoardButton workspaceId={workspace.id} />
      </div>
      <div className="relative mt-3">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-8 rounded-md pl-8 text-xs"
          placeholder="Search boards..."
          aria-label="Search boards"
        />
      </div>
      <nav className="mt-4 space-y-0.5">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
              item.label === "Boards" && "bg-primary/10 text-primary",
            )}
          >
            <item.icon className="size-3.5" />
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

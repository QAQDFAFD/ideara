"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Pencil, Plus, Trash2 } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { trpc } from "@/trpc/react";

type WorkspaceItem = {
  id: string;
  name: string;
};

export function WorkspaceSwitcher({
  workspace,
  workspaces,
}: {
  workspace: WorkspaceItem;
  workspaces: WorkspaceItem[];
}) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [createOpen, setCreateOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [createName, setCreateName] = useState("New Workspace");
  const [renameName, setRenameName] = useState(workspace.name);
  const [createError, setCreateError] = useState<string | null>(null);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const createNameIsValid = createName.trim().length > 0;
  const renameNameIsValid = renameName.trim().length > 0;

  const fallbackWorkspaceId = useMemo(
    () => workspaces.find((item) => item.id !== workspace.id)?.id,
    [workspace.id, workspaces],
  );

  const createWorkspace = trpc.workspace.create.useMutation({
    async onSuccess(created) {
      await utils.workspace.list.invalidate();
      setCreateOpen(false);
      setCreateName("New Workspace");
      setCreateError(null);
      router.push(`/dashboard?workspaceId=${created.id}`);
      router.refresh();
    },
    onError(error) {
      setCreateError(error.message);
    },
  });

  const updateWorkspace = trpc.workspace.update.useMutation({
    async onSuccess() {
      await utils.workspace.list.invalidate();
      setRenameOpen(false);
      setRenameError(null);
      router.refresh();
    },
    onError(error) {
      setRenameError(error.message);
    },
  });

  const deleteWorkspace = trpc.workspace.delete.useMutation({
    async onSuccess() {
      await utils.workspace.list.invalidate();
      setDeleteOpen(false);
      router.push(
        fallbackWorkspaceId
          ? `/dashboard?workspaceId=${fallbackWorkspaceId}`
          : "/dashboard",
      );
      router.refresh();
    },
    onError(error) {
      setDeleteError(error.message);
    },
  });

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!createNameIsValid) {
      return;
    }
    createWorkspace.mutate({ name: createName });
  }

  function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!renameNameIsValid) {
      return;
    }
    updateWorkspace.mutate({ id: workspace.id, name: renameName });
  }

  function handleDelete() {
    setDeleteError(null);
    deleteWorkspace.mutate({ id: workspace.id });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-12 w-full justify-between rounded-md px-3"
          >
            <span className="min-w-0 text-left">
              <span className="block truncate text-sm font-semibold">
                {workspace.name}
              </span>
              <span className="block text-xs font-normal text-muted-foreground">
                Workspace
              </span>
            </span>
            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          <DropdownMenuGroup>
            {workspaces.map((item) => (
              <DropdownMenuItem key={item.id} asChild>
                <Link
                  href={`/dashboard?workspaceId=${item.id}`}
                  className={cn(
                    "justify-between",
                    item.id === workspace.id && "text-primary",
                  )}
                >
                  <span className="truncate">{item.name}</span>
                  {item.id === workspace.id ? <Check className="size-4" /> : null}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={() => {
                setCreateError(null);
                setCreateOpen(true);
              }}
            >
              <Plus className="size-4" />
              New workspace
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                setRenameName(workspace.name);
                setRenameError(null);
                setRenameOpen(true);
              }}
            >
              <Pencil className="size-4" />
              Rename current
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => {
                setDeleteError(null);
                setDeleteOpen(true);
              }}
            >
              <Trash2 className="size-4" />
              Delete current
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create workspace</DialogTitle>
            <DialogDescription>
              Create a personal space to organize a separate set of boards.
            </DialogDescription>
          </DialogHeader>
          <form className="flex flex-col gap-4" onSubmit={handleCreate}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="create-workspace-name">Name</Label>
              <Input
                id="create-workspace-name"
                maxLength={80}
                value={createName}
                onChange={(event) => {
                  setCreateError(null);
                  setCreateName(event.target.value);
                }}
              />
            </div>
            {createError ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {createError}
              </p>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={createWorkspace.isPending || !createNameIsValid}
                type="submit"
              >
                {createWorkspace.isPending ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename workspace</DialogTitle>
            <DialogDescription>
              Update the name shown in the sidebar and board header.
            </DialogDescription>
          </DialogHeader>
          <form className="flex flex-col gap-4" onSubmit={handleRename}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="rename-workspace-name">Name</Label>
              <Input
                id="rename-workspace-name"
                maxLength={80}
                value={renameName}
                onChange={(event) => {
                  setRenameError(null);
                  setRenameName(event.target.value);
                }}
              />
            </div>
            {renameError ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {renameError}
              </p>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameOpen(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={updateWorkspace.isPending || !renameNameIsValid}
                type="submit"
              >
                {updateWorkspace.isPending ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete workspace</DialogTitle>
            <DialogDescription>
              Empty workspaces can be deleted. Workspaces with boards must be
              cleaned up first.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="rounded-md border bg-muted/35 p-3 text-sm">
              <span className="font-medium">{workspace.name}</span>
            </div>
            {deleteError ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {deleteError}
              </p>
            ) : null}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeleteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={deleteWorkspace.isPending}
                type="button"
                variant="destructive"
                onClick={handleDelete}
              >
                {deleteWorkspace.isPending ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

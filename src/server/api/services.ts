import { and, count, desc, eq } from "drizzle-orm";

import { normalizeAccentColor, normalizeThemeMode } from "@/lib/theme";
import { getDb, schema } from "@/server/db";

export class WorkspaceNotEmptyError extends Error {
  constructor() {
    super("Delete the boards in this workspace before deleting the workspace.");
    this.name = "WorkspaceNotEmptyError";
  }
}

export async function ensurePersonalWorkspace(userId: string) {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.ownerId, userId))
    .orderBy(desc(schema.workspaces.updatedAt))
    .limit(1);

  if (existing) {
    return existing;
  }

  const [workspace] = await db
    .insert(schema.workspaces)
    .values({
      ownerId: userId,
      name: "Personal Workspace",
    })
    .returning();

  return workspace;
}

export async function getWorkspaceForUser(userId: string, workspaceId: string) {
  const [workspace] = await getDb()
    .select()
    .from(schema.workspaces)
    .where(
      and(
        eq(schema.workspaces.id, workspaceId),
        eq(schema.workspaces.ownerId, userId),
      ),
    )
    .limit(1);

  return workspace ?? null;
}

export async function getActiveWorkspace(userId: string, workspaceId?: string) {
  if (workspaceId) {
    const selected = await getWorkspaceForUser(userId, workspaceId);

    if (selected) {
      return selected;
    }
  }

  return ensurePersonalWorkspace(userId);
}

export async function listWorkspaces(userId: string) {
  return getDb()
    .select()
    .from(schema.workspaces)
    .where(eq(schema.workspaces.ownerId, userId))
    .orderBy(desc(schema.workspaces.updatedAt));
}

export async function createWorkspace(userId: string, name: string) {
  const [workspace] = await getDb()
    .insert(schema.workspaces)
    .values({
      ownerId: userId,
      name,
    })
    .returning();

  return workspace;
}

export async function updateWorkspace(
  userId: string,
  workspaceId: string,
  name: string,
) {
  const [workspace] = await getDb()
    .update(schema.workspaces)
    .set({ name, updatedAt: new Date() })
    .where(
      and(
        eq(schema.workspaces.id, workspaceId),
        eq(schema.workspaces.ownerId, userId),
      ),
    )
    .returning();

  return workspace;
}

export async function deleteWorkspace(userId: string, workspaceId: string) {
  const workspace = await getWorkspaceForUser(userId, workspaceId);

  if (!workspace) {
    return null;
  }

  const [{ value: boardCount }] = await getDb()
    .select({ value: count() })
    .from(schema.boards)
    .where(
      and(
        eq(schema.boards.workspaceId, workspaceId),
        eq(schema.boards.ownerId, userId),
      ),
    );

  if (boardCount > 0) {
    throw new WorkspaceNotEmptyError();
  }

  await getDb()
    .delete(schema.workspaces)
    .where(
      and(
        eq(schema.workspaces.id, workspaceId),
        eq(schema.workspaces.ownerId, userId),
      ),
    );

  return workspace;
}

export async function listBoards(userId: string, workspaceId?: string) {
  const where = workspaceId
    ? and(eq(schema.boards.ownerId, userId), eq(schema.boards.workspaceId, workspaceId))
    : eq(schema.boards.ownerId, userId);

  return getDb()
    .select()
    .from(schema.boards)
    .where(where)
    .orderBy(desc(schema.boards.updatedAt));
}

export async function getBoard(userId: string, boardId: string) {
  const [board] = await getDb()
    .select()
    .from(schema.boards)
    .where(and(eq(schema.boards.id, boardId), eq(schema.boards.ownerId, userId)))
    .limit(1);

  return board ?? null;
}

export async function createBoard(
  userId: string,
  input: { workspaceId?: string; title?: string },
) {
  const workspace = input.workspaceId
    ? await getWorkspaceForUser(userId, input.workspaceId)
    : await ensurePersonalWorkspace(userId);

  if (!workspace) {
    return null;
  }

  const [board] = await getDb()
    .insert(schema.boards)
    .values({
      ownerId: userId,
      workspaceId: workspace.id,
      title: input.title?.trim() || "Untitled Board",
      lastSavedAt: new Date(),
    })
    .returning();

  return board;
}

export async function updateBoard(
  userId: string,
  boardId: string,
  input: {
    title?: string;
    description?: string;
    tags?: string[];
    sceneJson?: string | null;
    thumbnailUrl?: string | null;
  },
) {
  const now = new Date();
  const [board] = await getDb()
    .update(schema.boards)
    .set({
      ...input,
      title: input.title?.trim() || input.title,
      updatedAt: now,
      lastSavedAt: input.sceneJson !== undefined ? now : undefined,
    })
    .where(and(eq(schema.boards.id, boardId), eq(schema.boards.ownerId, userId)))
    .returning();

  return board;
}

export async function deleteBoard(userId: string, boardId: string) {
  await getDb()
    .delete(schema.boards)
    .where(and(eq(schema.boards.id, boardId), eq(schema.boards.ownerId, userId)));
}

export async function getPreferences(userId: string) {
  const db = getDb();
  const [existing] = await db
    .select()
    .from(schema.userPreferences)
    .where(eq(schema.userPreferences.userId, userId))
    .limit(1);

  if (existing) {
    return {
      ...existing,
      themeMode: normalizeThemeMode(existing.themeMode),
      accentColor: normalizeAccentColor(existing.accentColor),
    };
  }

  const [created] = await db
    .insert(schema.userPreferences)
    .values({ userId })
    .returning();

  return {
    ...created,
    themeMode: normalizeThemeMode(created.themeMode),
    accentColor: normalizeAccentColor(created.accentColor),
  };
}

export async function updatePreferences(
  userId: string,
  input: { themeMode: string; accentColor: string },
) {
  const themeMode = normalizeThemeMode(input.themeMode);
  const accentColor = normalizeAccentColor(input.accentColor);

  const [preferences] = await getDb()
    .insert(schema.userPreferences)
    .values({
      userId,
      themeMode,
      accentColor,
    })
    .onConflictDoUpdate({
      target: schema.userPreferences.userId,
      set: {
        themeMode,
        accentColor,
        updatedAt: new Date(),
      },
    })
    .returning();

  return preferences;
}

import { boardRouter } from "@/server/api/routers/board";
import { preferencesRouter } from "@/server/api/routers/preferences";
import { workspaceRouter } from "@/server/api/routers/workspace";
import { createTRPCRouter } from "@/server/api/trpc";

export const appRouter = createTRPCRouter({
  board: boardRouter,
  preferences: preferencesRouter,
  workspace: workspaceRouter,
});

export type AppRouter = typeof appRouter;

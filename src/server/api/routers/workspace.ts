import { z } from "zod";
import { TRPCError } from "@trpc/server";

import {
  createWorkspace,
  deleteWorkspace,
  listWorkspaces,
  updateWorkspace,
  WorkspaceNotEmptyError,
} from "@/server/api/services";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";

export const workspaceRouter = createTRPCRouter({
  list: protectedProcedure.query(({ ctx }) => listWorkspaces(ctx.userId)),
  create: protectedProcedure
    .input(z.object({ name: z.string().trim().min(1).max(80) }))
    .mutation(({ ctx, input }) => createWorkspace(ctx.userId, input.name)),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        name: z.string().trim().min(1).max(80),
      }),
    )
    .mutation(({ ctx, input }) =>
      updateWorkspace(ctx.userId, input.id, input.name),
    ),
  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      try {
        const workspace = await deleteWorkspace(ctx.userId, input.id);

        if (!workspace) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Workspace not found.",
          });
        }

        return workspace;
      } catch (error) {
        if (error instanceof WorkspaceNotEmptyError) {
          throw new TRPCError({
            code: "CONFLICT",
            message: error.message,
          });
        }

        throw error;
      }
    }),
});

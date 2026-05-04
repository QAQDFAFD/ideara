import { z } from "zod";
import { TRPCError } from "@trpc/server";

import {
  createBoard,
  deleteBoard,
  getBoard,
  listBoards,
  updateBoard,
} from "@/server/api/services";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";

export const boardRouter = createTRPCRouter({
  list: protectedProcedure
    .input(z.object({ workspaceId: z.string().optional() }).optional())
    .query(({ ctx, input }) => listBoards(ctx.userId, input?.workspaceId)),
  get: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .query(({ ctx, input }) => getBoard(ctx.userId, input.id)),
  create: protectedProcedure
    .input(
      z.object({
        workspaceId: z.string().optional(),
        title: z.string().trim().max(120).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const board = await createBoard(ctx.userId, input);

      if (!board) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workspace not found.",
        });
      }

      return board;
    }),
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1),
        title: z.string().trim().min(1).max(120).optional(),
        description: z.string().max(500).optional(),
        tags: z.array(z.string().trim().min(1).max(32)).max(12).optional(),
        sceneJson: z.string().nullable().optional(),
        thumbnailUrl: z.string().nullable().optional(),
      }),
    )
    .mutation(({ ctx, input }) => {
      const { id, ...data } = input;

      return updateBoard(ctx.userId, id, data);
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.string().min(1) }))
    .mutation(({ ctx, input }) => deleteBoard(ctx.userId, input.id)),
});

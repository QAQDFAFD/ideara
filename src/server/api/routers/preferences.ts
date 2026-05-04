import { z } from "zod";

import { getPreferences, updatePreferences } from "@/server/api/services";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";

export const preferencesRouter = createTRPCRouter({
  get: protectedProcedure.query(({ ctx }) => getPreferences(ctx.userId)),
  update: protectedProcedure
    .input(
      z.object({
        themeMode: z.enum(["system", "light", "dark"]),
        accentColor: z.enum(["violet", "blue", "pink", "cyan"]),
      }),
    )
    .mutation(({ ctx, input }) => updatePreferences(ctx.userId, input)),
});

import { initTRPC, TRPCError } from "@trpc/server";
import { prisma } from "./prisma";
import { PrismaRateLimiter } from "./prisma-rate-limiter";

type TRPCContext = {
  ip: string;
};

const t = initTRPC.context<TRPCContext>().create();
const rateLimiter = new PrismaRateLimiter(prisma);

export const router = t.router;
export const publicProcedure = t.procedure;

export const rateLimitedProcedure = t.procedure.use(async ({ ctx, next }) => {
  const isAllowed = await rateLimiter.isAllowed(ctx.ip);

  if (!isAllowed) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Muitos pedidos seguidos. Espere um minuto e tente de novo",
    });
  }

  return next();
});

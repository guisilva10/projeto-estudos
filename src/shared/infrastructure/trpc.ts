import { initTRPC, TRPCError } from "@trpc/server";
import { ZodError } from "zod";
import { prisma } from "./prisma";
import { PrismaRateLimiter } from "./prisma-rate-limiter";

type TRPCContext = {
  ip: string;
};

const t = initTRPC.context<TRPCContext>().create({
  errorFormatter({ shape, error }) {
    // O stack também sai: ele repete a mensagem original.
    if (error.code === "INTERNAL_SERVER_ERROR") {
      return {
        ...shape,
        message: "Algo deu errado. Tente de novo em instantes",
        data: { ...shape.data, stack: undefined },
      };
    }

    if (error.cause instanceof ZodError) {
      return { ...shape, message: error.cause.issues[0].message };
    }

    return shape;
  },
});

export const router = t.router;
function rateLimitedProcedure(scope: string, maxRequests: number) {
  const rateLimiter = new PrismaRateLimiter(prisma, scope, maxRequests);

  return t.procedure.use(async ({ ctx, next }) => {
    const isAllowed = await rateLimiter.isAllowed(ctx.ip);

    if (!isAllowed) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: "Muitos pedidos seguidos. Espere um minuto e tente de novo",
      });
    }

    return next();
  });
}

export const readProcedure = rateLimitedProcedure("read", 120);
export const writeProcedure = rateLimitedProcedure("write", 10);

import { appRouter } from "@/app/_trpc/app-router";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => ({
      ip: req.headers.get("x-forwarded-for") ?? "unknown",
    }),
  });

export { handler as GET, handler as POST };

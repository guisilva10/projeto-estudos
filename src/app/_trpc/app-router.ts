import { taskRouter } from "@/features/tasks/presentation/task-router";
import { router } from "@/shared/infrastructure/trpc";

export const appRouter = router({ task: taskRouter });

export type AppRouter = typeof appRouter;

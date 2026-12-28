import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { prisma } from "@/shared/infrastructure/prisma";
import {
  publicProcedure,
  rateLimitedProcedure,
  router,
} from "@/shared/infrastructure/trpc";
import { CreateTaskUseCase } from "../application/create-task";
import { ListTasksUseCase } from "../application/list-tasks";
import {
  InvalidTaskTitleError,
  TaskAlreadyDoneError,
  TaskNotDone,
  TaskNotFoundError,
} from "../domain/errors/task-errors";
import { PrismaTaskRepository } from "../infrastructure/prisma-task-repository";
import { CompleteTaskUseCase } from "../application/complete-task";
import { ReopenTaskUseCase } from "../application/reopen-task";
import { RemoveTaskUseCase } from "../application/remove-task";

const taskRepository = new PrismaTaskRepository(prisma);
const createTask = new CreateTaskUseCase(taskRepository);
const listTasks = new ListTasksUseCase(taskRepository);
const completeTask = new CompleteTaskUseCase(taskRepository);
const reopenTask = new ReopenTaskUseCase(taskRepository);
const removeTask = new RemoveTaskUseCase(taskRepository);

export const taskRouter = router({
  list: publicProcedure.query(() => listTasks.execute()),
  create: rateLimitedProcedure
    .input(
      z.object({
        title: z.string(),
        priority: z.enum(["low", "medium", "high"]),
        dueDate: z.iso.date().nullable(),
      }),
    )
    .mutation(async ({ input }) => {
      try {
        return await createTask.execute(input);
      } catch (error) {
        if (error instanceof InvalidTaskTitleError) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message,
            cause: error,
          });
        }
        throw error;
      }
    }),
  complete: rateLimitedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      try {
        return await completeTask.execute(input);
      } catch (error) {
        if (error instanceof TaskAlreadyDoneError) {
          throw new TRPCError({
            code: "CONFLICT",
            message: error.message,
            cause: error,
          });
        }
        if (error instanceof TaskNotFoundError) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: error.message,
            cause: error,
          });
        }
        throw error;
      }
    }),
  reopen: rateLimitedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      try {
        return await reopenTask.execute(input);
      } catch (error) {
        if (error instanceof TaskNotDone) {
          throw new TRPCError({
            code: "CONFLICT",
            message: error.message,
            cause: error,
          });
        }
        if (error instanceof TaskNotFoundError) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: error.message,
            cause: error,
          });
        }
        throw error;
      }
    }),
  remove: rateLimitedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      try {
        return await removeTask.execute(input);
      } catch (error) {
        if (error instanceof TaskNotFoundError) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: error.message,
            cause: error,
          });
        }
        throw error;
      }
    }),
});

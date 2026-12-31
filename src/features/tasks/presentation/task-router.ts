import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { prisma } from "@/shared/infrastructure/prisma";
import {
  readProcedure,
  router,
  writeProcedure,
} from "@/shared/infrastructure/trpc";
import { CreateTaskUseCase } from "../application/create-task";
import { ListTasksUseCase } from "../application/list-tasks";
import {
  InvalidTaskTitleError,
  TaskAlreadyDoneError,
  TaskNotDone,
  TaskNotFoundError,
} from "../domain/errors/task-errors";
import {
  EMPTY_TITLE_MESSAGE,
  MAX_TITLE_LENGTH,
  TITLE_TOO_LONG_MESSAGE,
} from "../domain/entities/task";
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

const taskIdInput = z.object({
  id: z.uuid("Identificador de tarefa inválido"),
});

export const taskRouter = router({
  list: readProcedure.query(() => listTasks.execute()),
  create: writeProcedure
    .input(
      z.object({
        title: z
          .string(EMPTY_TITLE_MESSAGE)
          .trim()
          .min(1, EMPTY_TITLE_MESSAGE)
          .max(MAX_TITLE_LENGTH, TITLE_TOO_LONG_MESSAGE),
        priority: z.enum(["low", "medium", "high"], "Prioridade inválida"),
        dueDate: z.iso.date("Data inválida").nullable(),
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
  complete: writeProcedure
    .input(taskIdInput)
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
  reopen: writeProcedure
    .input(taskIdInput)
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
  remove: writeProcedure
    .input(taskIdInput)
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

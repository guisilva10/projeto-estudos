import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/app/_trpc/client";
import {
  isOverdue,
  type TaskPriority,
  type TaskStatus,
} from "../domain/entities/task";
import { toast } from "@/app/_components/ui/toast";

export type TaskView = {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
  priority: TaskPriority;
  dueDate: string | null;
  isOverdue: boolean;
};

type NewTask = Pick<TaskView, "title" | "priority" | "dueDate">;

export function getToday() {
  return new Date().toLocaleDateString("en-CA");
}

export function useTasks() {
  const trpc = useTRPC();
  const { data, isError } = useQuery(trpc.task.list.queryOptions());

  const tasks = data?.map(
    (task): TaskView => ({
      ...task,

      isOverdue: isOverdue(task, getToday()),
    }),
  );

  return { tasks, isError };
}

export function useCreateTask(onCreated: () => void) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const createTask = useMutation(
    trpc.task.create.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(trpc.task.list.queryFilter());
        onCreated();
        toast.add({ title: "Tarefa criada com sucesso", type: "success" });
      },
    }),
  );

  return {
    isPending: createTask.isPending,
    error: createTask.error,
    create: (task: NewTask) => {
      createTask.mutate({
        title: task.title,
        dueDate: task.dueDate,
        priority: task.priority,
      });
    },
  };
}

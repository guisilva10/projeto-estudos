import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/app/_trpc/client";
import { toast } from "@/app/_components/ui/toast";

export function useToggleTask(id: string, isDone: boolean) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const notifyAndRefresh = (title: string) => async () => {
    toast.add({ title: title, type: "success" });
    await queryClient.invalidateQueries(trpc.task.list.queryFilter());
  };

  const completeTask = useMutation(
    trpc.task.complete.mutationOptions({
      onSuccess: notifyAndRefresh("Tarefa concluída"),
    }),
  );

  const reopenTask = useMutation(
    trpc.task.reopen.mutationOptions({
      onSuccess: notifyAndRefresh("Tarefa reaberta"),
    }),
  );

  return {
    isPending: completeTask.isPending || reopenTask.isPending,
    error: completeTask.error ?? reopenTask.error,
    toggle: () => {
      if (isDone) {
        reopenTask.mutate({ id });
      } else {
        completeTask.mutate({ id });
      }
    },
  };
}

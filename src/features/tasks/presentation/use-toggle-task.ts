import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/app/_trpc/client";

export function useToggleTask(id: string, isDone: boolean) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const onSuccess = async () => {
    await queryClient.invalidateQueries(trpc.task.list.queryFilter());
  };

  const completeTask = useMutation(
    trpc.task.complete.mutationOptions({ onSuccess }),
  );
  const reopenTask = useMutation(
    trpc.task.reopen.mutationOptions({ onSuccess }),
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

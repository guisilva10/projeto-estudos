import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/app/_trpc/client";
import { toast } from "@/app/_components/ui/toast";

export function useRemoveTask(id: string) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const onSuccess = async () => {
    await queryClient.invalidateQueries(trpc.task.list.queryFilter());
    toast.add({ title: "Tarefa removida com sucesso!", type: "success" });
  };

  const removeTask = useMutation(
    trpc.task.remove.mutationOptions({ onSuccess }),
  );

  return {
    isPending: removeTask.isPending,
    error: removeTask.error,
    remove: () => removeTask.mutate({ id }),
  };
}

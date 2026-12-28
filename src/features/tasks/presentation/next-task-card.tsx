"use client";

import { CheckIcon } from "lucide-react";
import { Button } from "@/app/_components/ui/button";
import { Skeleton } from "@/app/_components/ui/skeleton";
import { HighlightSpheres } from "./highlight-spheres";
import { compareByUrgency, getDueDateText, PRIORITIES } from "./task-meta";
import { type TaskView, useTasks } from "./use-tasks";
import { useToggleTask } from "./use-toggle-task";

export function NextTaskCard() {
  const { tasks, isError } = useTasks();

  if (isError) return null;
  if (!tasks) return <Skeleton className="min-h-72 rounded-2xl" />;

  const [nextTask] = tasks
    .filter((task) => task.status !== "done")
    .sort(compareByUrgency);

  return (
    <section
      aria-labelledby="next-task-title"
      className="relative isolate flex min-h-72 flex-col justify-between gap-6 overflow-hidden rounded-2xl bg-secondary p-6 text-secondary-foreground shadow-sm"
    >
      <HighlightSpheres variant="pile" />
      <h2 id="next-task-title" className="text-sm font-medium">
        Próxima tarefa
      </h2>
      {nextTask ? (
        <NextTask key={nextTask.id} task={nextTask} />
      ) : (
        <p className="text-3xl font-semibold tracking-tight text-balance">
          {tasks.length === 0
            ? "Crie sua primeira tarefa."
            : "Tudo em dia por aqui."}
        </p>
      )}
    </section>
  );
}

function NextTask({ task }: { task: TaskView }) {
  const { toggle, isPending, error } = useToggleTask(task.id, false);

  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="line-clamp-3 text-3xl font-semibold tracking-tight text-balance wrap-anywhere">
          {task.title}
        </p>
        <p className="text-secondary-foreground/80">
          {getDueDateText(task)}, prioridade{" "}
          {PRIORITIES[task.priority].label.toLowerCase()}
        </p>
      </div>
      <div className="flex flex-col items-start gap-2">
        <Button
          variant="glossy"
          className="h-11 gap-2.5 pr-5 pl-2"
          disabled={isPending}
          onClick={toggle}
        >
          <CheckIcon aria-hidden="true" />
          Concluir tarefa
        </Button>
        {error && (
          <p role="alert" className="text-sm">
            {error.message}
          </p>
        )}
      </div>
    </>
  );
}

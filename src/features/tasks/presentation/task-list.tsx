"use client";

import Link from "next/link";
import { Skeleton } from "@/app/_components/ui/skeleton";
import { TaskItem } from "./task-item";
import { useTasks } from "./use-tasks";

const MAX_VISIBLE_TASKS = 5;
const NO_DUE_DATE = "9999-12-31";

export function TaskList() {
  const { tasks, isError } = useTasks();

  if (isError) {
    return (
      <p role="alert" className="text-destructive">
        Não foi possível carregar as tarefas.
      </p>
    );
  }

  if (!tasks) return <Skeleton className="h-40 w-full rounded-xl" />;

  const pendingTasks = tasks
    .filter((task) => task.status !== "done")
    .sort((a, b) =>
      (a.dueDate ?? NO_DUE_DATE).localeCompare(b.dueDate ?? NO_DUE_DATE),
    );

  return (
    <section aria-labelledby="task-list-title" className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 id="task-list-title" className="font-medium">
          Para fazer
        </h2>
        <Link
          href="/tasks"
          className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
        >
          Ver todas
        </Link>
      </div>
      {pendingTasks.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-muted-foreground">
          {tasks.length === 0
            ? "Nenhuma tarefa ainda. Crie a primeira acima."
            : "Tudo feito por aqui."}
        </p>
      ) : (
        <ul className="divide-y rounded-xl bg-card px-4 text-card-foreground">
          {pendingTasks.slice(0, MAX_VISIBLE_TASKS).map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { Skeleton } from "@/app/_components/ui/skeleton";
import { TaskItem } from "./task-item";
import { compareByUrgency } from "./task-meta";
import { getToday, type TaskView, useTasks } from "./use-tasks";

const MAX_VISIBLE_TASKS = 5;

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

  if (tasks.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
        Nenhuma tarefa ainda. Crie a primeira em Nova tarefa.
      </p>
    );
  }

  const today = getToday();
  const pendingTasks = tasks
    .filter((task) => task.status !== "done")
    .sort(compareByUrgency);
  const isDue = (task: TaskView) =>
    task.dueDate !== null && task.dueDate <= today;

  return (
    <>
      <TaskSection
        id="due-tasks"
        title="Hoje e atrasadas"
        tasks={pendingTasks.filter(isDue)}
        emptyMessage="Nada vence hoje."
      />
      <TaskSection
        id="upcoming-tasks"
        title="Próximas"
        tasks={pendingTasks.filter((task) => !isDue(task))}
        emptyMessage="Nenhuma tarefa na fila."
      />
    </>
  );
}

type TaskSectionProps = {
  id: string;
  title: string;
  tasks: TaskView[];
  emptyMessage: string;
};

function TaskSection({ id, title, tasks, emptyMessage }: TaskSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="overflow-hidden rounded-xl border bg-card shadow-sm"
    >
      <div className="flex min-h-13 items-center gap-2 border-b px-4">
        <h2 id={id} className="font-semibold">
          {title}
        </h2>
        <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
        {tasks.length > MAX_VISIBLE_TASKS && (
          <Link
            href="/tasks"
            className="ml-auto inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline"
          >
            Ver todas
          </Link>
        )}
      </div>
      {tasks.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ul className="divide-y">
          {tasks.slice(0, MAX_VISIBLE_TASKS).map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      )}
    </section>
  );
}

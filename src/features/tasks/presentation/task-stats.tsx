"use client";

import {
  Progress,
  ProgressLabel,
} from "@/app/_components/ui/progress";
import { Skeleton } from "@/app/_components/ui/skeleton";
import { HighlightSpheres } from "./highlight-spheres";
import { getToday, useTasks } from "./use-tasks";

export function TaskStats() {
  const { tasks, isError } = useTasks();

  if (isError) return null;
  if (!tasks) return <Skeleton className="min-h-72 rounded-2xl" />;

  const pendingTasks = tasks.filter((task) => task.status !== "done");
  const overdueCount = tasks.filter((task) => task.isOverdue).length;
  const doneCount = tasks.length - pendingTasks.length;
  const percentage =
    tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  const stats = [
    {
      label: "Para hoje",
      value: pendingTasks.filter((task) => task.dueDate === getToday()).length,
    },
    { label: "Pendentes", value: pendingTasks.length },
    { label: "Atrasadas", value: overdueCount, isAlert: overdueCount > 0 },
  ];

  return (
    <section
      aria-labelledby="progress-title"
      className="relative isolate flex min-h-72 flex-col justify-between gap-6 overflow-hidden rounded-2xl border bg-card p-6 shadow-sm"
    >
      <HighlightSpheres variant="float" />
      <h2 id="progress-title" className="text-sm font-medium">
        Seu progresso
      </h2>
      <div className="flex flex-col gap-4">
        <p className="flex flex-wrap items-baseline gap-x-3">
          <span className="text-6xl font-semibold tracking-tight tabular-nums">
            {percentage}%
          </span>
          <span className="text-muted-foreground">
            {doneCount} de {tasks.length} concluídas
          </span>
        </p>
        <Progress value={percentage}>
          <ProgressLabel className="sr-only">Tarefas concluídas</ProgressLabel>
        </Progress>
      </div>
      <dl className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, isAlert }) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd
              className={`text-xl font-semibold tabular-nums ${isAlert ? "text-destructive" : ""}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
